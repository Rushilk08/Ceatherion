const db = require('../config/db');
const { COMPLAINT_STATUS, INCIDENT_STATUS } = require('../config/constants');
const complaintModel = require('../models/complaintModel');
const incidentModel = require('../models/incidentModel');
const notificationModel = require('../models/notificationModel');
const { analyzeComplaintWithAI } = require('../services/aiService');
const { evaluateDuplicate } = require('../services/duplicateService');
const { resolveDepartmentForCategory, calculateSlaDueAt } = require('../services/routingService');

/**
 * Full 6-step CivicAI verification & submission pipeline:
 * Capture -> Validate -> Hash -> Classify -> Compare -> Decide (route / link / flag).
 */
async function createComplaint(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Complaint image file is required' });
    }

    const latitude = Number(req.body.latitude);
    const longitude = Number(req.body.longitude);
    if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
      return res.status(400).json({ error: 'Valid latitude and longitude are required' });
    }

    const userDescription = req.body.description || '';
    const title = req.body.title || null;
    const captureSource = req.body.captureSource === 'upload' ? 'upload' : 'camera';
    const language = req.body.language === 'kn' ? 'kn' : 'en';
    const gpsAccuracyMeters = req.body.gpsAccuracyMeters ? Number(req.body.gpsAccuracyMeters) : null;
    const capturedAt = req.body.capturedAt || new Date().toISOString();
    const address = req.body.address || null;
    const citizenConfirmed = req.body.confirm !== 'false';
    const imageUrl = `/uploads/${req.file.filename}`;

    // Step 3 & 4: Hash & Classify via Member 2 AI service (with fallback)
    const aiResult = await analyzeComplaintWithAI({
      filePath: req.file.path,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      latitude,
      longitude,
      userDescription,
      language,
      captureSource,
    });

    // Step 5: Compare against existing complaints/incidents
    const dupResult = await evaluateDuplicate({
      sha256: aiResult.sha256,
      phash: aiResult.phash,
      category: aiResult.category,
      latitude,
      longitude,
    });

    const department = await resolveDepartmentForCategory(aiResult.category);
    const slaDueAt = calculateSlaDueAt(aiResult.priority);

    // Step 6: Decide & Persist atomically
    const result = await db.withTransaction(async (client) => {
      let incident = null;
      let complaintStatus = citizenConfirmed ? COMPLAINT_STATUS.SUBMITTED : COMPLAINT_STATUS.DRAFT;

      if (dupResult.decision === 'link_duplicate' && dupResult.matchedIncidentId) {
        incident = await incidentModel.findByIdOrCode(dupResult.matchedIncidentId);
        complaintStatus = COMPLAINT_STATUS.LINKED_DUPLICATE;
      } else if (dupResult.decision === 'flag_review' && dupResult.matchedIncidentId) {
        incident = await incidentModel.findByIdOrCode(dupResult.matchedIncidentId);
        complaintStatus = COMPLAINT_STATUS.FLAGGED_REVIEW;
      } else {
        const incidentStatus =
          aiResult.authenticityFlags.length > 0 && aiResult.aiAvailable
            ? INCIDENT_STATUS.UNDER_REVIEW
            : INCIDENT_STATUS.OPEN;

        const incidentTitle =
          title || `${aiResult.category.replace(/_/g, ' ')} reported`.replace(/^\w/, (c) => c.toUpperCase());

        incident = await incidentModel.createIncident(
          {
            title: incidentTitle,
            category: aiResult.category,
            description: aiResult.description,
            priority: aiResult.priority,
            status: incidentStatus,
            departmentId: department ? department.id : null,
            latitude,
            longitude,
            address,
            slaDueAt,
          },
          client
        );

        await complaintModel.addStatusHistory(
          {
            incidentId: incident.id,
            actorId: req.user.id,
            toStatus: incidentStatus,
            note: `Incident created and routed to ${department ? department.name : 'General'}`,
          },
          client
        );
      }

      const complaint = await complaintModel.createComplaint(
        {
          incidentId: incident.id,
          citizenId: req.user.id,
          title: title || incident.title,
          userDescription,
          aiCategory: aiResult.category,
          aiDescription: aiResult.description,
          aiPriority: aiResult.priority,
          aiConfidence: aiResult.confidence,
          aiRawResponse: aiResult.rawResponse,
          captureSource,
          imageUrl,
          imageSha256: aiResult.sha256,
          imagePhash: aiResult.phash,
          imageMetadata: aiResult.imageMetadata,
          authenticityFlags: aiResult.authenticityFlags,
          duplicateMatchType: dupResult.matchType,
          duplicateScore: dupResult.score,
          latitude,
          longitude,
          gpsAccuracyMeters,
          capturedAt,
          address,
          language,
          status: complaintStatus,
          citizenConfirmed,
        },
        client
      );

      await complaintModel.addStatusHistory(
        {
          incidentId: incident.id,
          complaintId: complaint.id,
          actorId: req.user.id,
          toStatus: complaintStatus,
          note: dupResult.reason,
        },
        client
      );

      await notificationModel.createNotification(
        {
          userId: req.user.id,
          incidentId: incident.id,
          complaintId: complaint.id,
          type: 'complaint_submitted',
          title: `Complaint ${complaint.complaint_code} registered`,
          message:
            dupResult.decision === 'create_new'
              ? `Your report has been assigned to ${department ? department.name : 'General'} (${incident.incident_code}).`
              : `Your report (${complaint.complaint_code}) was linked to existing incident ${incident.incident_code}.`,
        },
        client
      );

      return { complaint, incident };
    });

    return res.status(201).json({
      complaint: result.complaint,
      incident: result.incident,
      department,
      duplicate: dupResult,
      ai: {
        available: aiResult.aiAvailable,
        category: aiResult.category,
        description: aiResult.description,
        priority: aiResult.priority,
        confidence: aiResult.confidence,
        authenticityFlags: aiResult.authenticityFlags,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function getMyComplaints(req, res, next) {
  try {
    const complaints = await complaintModel.listByCitizen(req.user.id);
    return res.json({ complaints });
  } catch (err) {
    return next(err);
  }
}

async function getComplaintByCode(req, res, next) {
  try {
    const complaint = await complaintModel.findByIdOrCode(req.params.idOrCode);
    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found' });
    }
    if (req.user.role === 'citizen' && complaint.citizen_id !== req.user.id) {
      return res.status(403).json({ error: 'You can only view your own complaints' });
    }
    const history = complaint.incident_id
      ? await complaintModel.getStatusHistoryForIncident(complaint.incident_id)
      : [];
    return res.json({ complaint, history });
  } catch (err) {
    return next(err);
  }
}

async function confirmComplaintReview(req, res, next) {
  try {
    const existing = await complaintModel.findByIdOrCode(req.params.idOrCode);
    if (!existing) {
      return res.status(404).json({ error: 'Complaint not found' });
    }
    if (existing.citizen_id !== req.user.id) {
      return res.status(403).json({ error: 'Only the reporting citizen can confirm this draft' });
    }

    const updated = await complaintModel.updateComplaintReview({
      complaintId: existing.id,
      citizenId: req.user.id,
      title: req.body.title || null,
      userDescription: req.body.description || null,
      status: COMPLAINT_STATUS.SUBMITTED,
    });
    return res.json({ complaint: updated });
  } catch (err) {
    return next(err);
  }
}

/**
 * Pre-submission AI photo analysis & authenticity check (Real vs Fake) + auto-fill.
 * Does NOT persist to the database; returns AI category, description, priority,
 * authenticity verdict, and duplicate check so the citizen can review and submit.
 */
async function analyzeComplaintDraft(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Image file is required for AI analysis' });
    }

    const latitude = Number(req.body.latitude ?? 12.2958);
    const longitude = Number(req.body.longitude ?? 76.6394);
    const userDescription = req.body.description || '';
    const captureSource = req.body.captureSource === 'upload' ? 'upload' : 'camera';
    const language = req.body.language === 'kn' ? 'kn' : 'en';

    const aiResult = await analyzeComplaintWithAI({
      filePath: req.file.path,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      latitude,
      longitude,
      userDescription,
      language,
      captureSource,
    });

    let dupResult = {
      decision: 'create_new',
      matchType: 'none',
      score: null,
      matchedIncidentId: null,
      matchedIncidentCode: null,
      reason: 'Duplicate check skipped (database unavailable)',
    };
    try {
      dupResult = await evaluateDuplicate({
        sha256: aiResult.sha256,
        phash: aiResult.phash,
        category: aiResult.category,
        latitude,
        longitude,
      });
    } catch {
      // Allow pre-submission AI verification even if DB is not initialized yet
    }

    let department = null;
    try {
      department = await resolveDepartmentForCategory(aiResult.category);
    } catch {
      // Fallback to category name if DB is unavailable
    }

    const authenticityObj = aiResult.rawResponse?.image?.authenticity || {};
    const imageAnalysisObj = aiResult.rawResponse?.image?.analysis || {};
    const riskLevel =
      authenticityObj.risk_level ||
      imageAnalysisObj.authenticity_risk ||
      'LOW_RISK';
    const isMockAi = Boolean(imageAnalysisObj.mock);
    const notRelevant = !isMockAi && aiResult.aiAvailable && imageAnalysisObj.image_relevant === false;

    let authenticityStatus = 'REAL';
    let isReal = true;
    let authenticityReason =
      authenticityObj.explanation || 'Image passed CivicAI authenticity & integrity checks.';

    if (!aiResult.aiAvailable) {
      authenticityStatus = 'REVIEW_REQUIRED';
      isReal = false;
      authenticityReason =
        'AI image analysis is unavailable. Check the AI service configuration and try again.';
    } else if (riskLevel === 'HIGH_RISK' || notRelevant) {
      authenticityStatus = 'FAKE';
      isReal = false;
      authenticityReason = notRelevant
        ? 'Image does not show a real-world civic issue (non-relevant or fake evidence).'
        : authenticityObj.explanation ||
          'Image flagged as potentially manipulated, synthetic, or non-authentic.';
    } else if (riskLevel === 'REVIEW_REQUIRED' || dupResult.matchType === 'exact_sha256') {
      authenticityStatus = 'REVIEW_REQUIRED';
      isReal = dupResult.matchType !== 'exact_sha256';
      authenticityReason =
        dupResult.matchType === 'exact_sha256'
          ? `Exact duplicate image already submitted (${dupResult.matchedIncidentCode}).`
          : authenticityObj.explanation ||
            'Image authenticity requires review; details auto-filled for verification.';
    }

    const generatedTitle = `${aiResult.category.replace(/_/g, ' ')} reported`.replace(/^\w/, (c) =>
      c.toUpperCase()
    );

    return res.json({
      authenticityStatus,
      isReal,
      authenticityReason,
      authenticityFlags: aiResult.authenticityFlags,
      aiAvailable: aiResult.aiAvailable,
      title: generatedTitle,
      category: aiResult.category,
      description: aiResult.description,
      priority: aiResult.priority,
      confidence: aiResult.confidence,
      department: department ? department.name : 'General Municipal Services',
      departmentCode: department ? department.code : 'GENERAL',
      duplicate: dupResult,
      sha256: aiResult.sha256,
      phash: aiResult.phash,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  analyzeComplaintDraft,
  createComplaint,
  getMyComplaints,
  getComplaintByCode,
  confirmComplaintReview,
};
