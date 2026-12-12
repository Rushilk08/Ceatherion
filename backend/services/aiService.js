const fs = require('fs');
const crypto = require('crypto');
const axios = require('axios');

function computeFileSha256(filePath) {
  const buffer = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

function getAiServiceUrl() {
  return (process.env.AI_SERVICE_URL || 'http://127.0.0.1:5001').replace(/\/+$/, '');
}

/**
 * Calls Member 2's FastAPI ai-service (`POST /api/ai/process-complaint`)
 * to verify, hash, classify, and score an image.
 * Falls back gracefully to local SHA-256 + keyword routing if AI service is unavailable.
 */
async function analyzeComplaintWithAI({
  complaintId = null,
  filePath,
  originalName,
  mimeType,
  latitude,
  longitude,
  userDescription = '',
  language = 'en',
  captureSource = 'camera',
  capturedAt = new Date().toISOString(),
  existingComplaints = [],
}) {
  const localSha256 = computeFileSha256(filePath);
  const aiServiceUrl = getAiServiceUrl();
  const timeoutMs = Number(process.env.AI_SERVICE_TIMEOUT_MS || 45000);
  const requestComplaintId = complaintId || `REQ-${Date.now()}`;

  try {
    const fileBuffer = fs.readFileSync(filePath);
    const formData = new FormData();
    const blob = new Blob([fileBuffer], { type: mimeType || 'image/jpeg' });

    formData.append('complaint_id', requestComplaintId);
    formData.append(
      'description',
      userDescription && userDescription.trim()
        ? userDescription.trim()
        : 'Civic issue reported via photo'
    );
    formData.append('latitude', String(latitude));
    formData.append('longitude', String(longitude));
    formData.append('timestamp', capturedAt);
    formData.append('image_source', captureSource);
    formData.append('existing_complaints', JSON.stringify(existingComplaints));
    formData.append('image', blob, originalName || 'complaint.jpg');

    const response = await axios.post(`${aiServiceUrl}/api/ai/process-complaint`, formData, {
      timeout: timeoutMs,
    });

    const data = response.data || {};
    const imageInfo = data.image || {};
    const imageAnalysis = imageInfo.analysis || {};
    const authenticity = imageInfo.authenticity || {};
    const complaintAnalysis = data.complaint_analysis || {};
    const priorityObj = data.priority || {};
    const verification = data.verification || {};

    const imageCategory =
      imageAnalysis.issue_category &&
      imageAnalysis.issue_category !== 'Other Civic Issues'
        ? imageAnalysis.issue_category
        : null;
    const textCategory =
      complaintAnalysis.category &&
      complaintAnalysis.category !== 'Other Civic Issues'
        ? complaintAnalysis.category
        : null;
    const rawCategory =
      imageCategory || textCategory || complaintAnalysis.category || 'Other Civic Issues';
    const rawPriority = priorityObj.priority || complaintAnalysis.priority || 'MID';

    const flags = [];
    if (authenticity.risk_level && authenticity.risk_level !== 'LOW_RISK') {
      flags.push(`authenticity_${String(authenticity.risk_level).toLowerCase()}`);
    }
    if (Array.isArray(authenticity.flags)) {
      flags.push(...authenticity.flags);
    }
    if (verification.needs_review || complaintAnalysis.needs_review || imageAnalysis.needs_human_review) {
      flags.push('needs_human_review');
    }

    const imageDesc =
      !imageAnalysis.mock &&
      imageAnalysis.description &&
      imageAnalysis.description !== 'No reliable image description is available.'
        ? imageAnalysis.description
        : null;

    let normalizedCategory = normalizeCategory(rawCategory);
    if (normalizedCategory === 'other' || normalizedCategory === 'other_civic_issues') {
      const inferredFromDesc = inferFallbackCategory(
        `${imageDesc || ''} ${complaintAnalysis.summary || ''} ${userDescription || ''}`
      );
      if (inferredFromDesc !== 'other') {
        normalizedCategory = inferredFromDesc;
      }
    }

    return {
      aiAvailable: Boolean(imageDesc),
      category: normalizedCategory,
      description:
        imageDesc ||
        userDescription ||
        'Image description unavailable. Please describe the issue.',
      priority: normalizePriority(rawPriority),
      confidence: typeof priorityObj.priority_score === 'number' ? priorityObj.priority_score : 0.85,
      sha256: imageInfo.sha256 || localSha256,
      phash: imageInfo.phash || null,
      imageMetadata: {
        language: complaintAnalysis.language || language,
        suggestedDepartment: verification.final_department || complaintAnalysis.suggested_department,
        verificationStatus: verification.verification_status || data.status,
      },
      authenticityFlags: [...new Set(flags)],
      rawResponse: data,
    };
  } catch (err) {
    return {
      aiAvailable: false,
      category: inferFallbackCategory(userDescription),
      description: userDescription || 'Civic issue pending AI classification',
      priority: 'medium',
      confidence: 0,
      sha256: localSha256,
      phash: null,
      imageMetadata: { fallback: true, reason: err.message },
      authenticityFlags: ['ai_service_unavailable'],
      rawResponse: { fallback: true, error: err.message },
    };
  }
}

async function checkAiServiceHealth() {
  const aiServiceUrl = getAiServiceUrl();
  try {
    const { data } = await axios.get(`${aiServiceUrl}/api/ai/health`, { timeout: 5000 });
    return { reachable: true, url: aiServiceUrl, ...data };
  } catch (err) {
    return { reachable: false, url: aiServiceUrl, error: err.message };
  }
}

function normalizeCategory(raw) {
  if (!raw || typeof raw !== 'string') return 'other';
  return raw.trim().toLowerCase().replace(/[\s-]+/g, '_');
}

function normalizePriority(raw) {
  const val = String(raw || '').trim().toLowerCase();
  if (val === 'mid') return 'medium';
  if (val === 'urgent') return 'critical';
  if (['critical', 'high', 'medium', 'low'].includes(val)) return val;
  return 'medium';
}

function inferFallbackCategory(text = '') {
  const lower = text.toLowerCase();
  if (lower.includes('pothole') || lower.includes('road')) return 'pothole';
  if (lower.includes('garbage') || lower.includes('waste') || lower.includes('trash')) return 'garbage';
  if (lower.includes('water') || lower.includes('pipe') || lower.includes('leak')) return 'water_leak';
  if (lower.includes('light') || lower.includes('lamp') || lower.includes('wire')) return 'streetlight_outage';
  if (lower.includes('drain') || lower.includes('flood') || lower.includes('sewage')) return 'drainage_blockage';
  if (lower.includes('manhole') || lower.includes('tree')) return 'open_manhole';
  return 'other';
}

module.exports = {
  analyzeComplaintWithAI,
  checkAiServiceHealth,
  computeFileSha256,
  normalizeCategory,
  normalizePriority,
};
