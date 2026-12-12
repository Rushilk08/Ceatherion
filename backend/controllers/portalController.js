const db = require('../config/db');
const { INCIDENT_STATUS, COMPLAINT_STATUS, SLA_HOURS_BY_PRIORITY } = require('../config/constants');
const incidentModel = require('../models/incidentModel');
const complaintModel = require('../models/complaintModel');
const notificationModel = require('../models/notificationModel');
const userModel = require('../models/userModel');
const analyticsModel = require('../models/analyticsModel');

function mapIncidentStatusToPortal(status, isOverdue = false) {
  if (isOverdue && !['resolved', 'rejected', 'escalated'].includes(status)) {
    return 'Overdue';
  }
  switch (status) {
    case 'open':
      return 'Pending';
    case 'assigned':
      return 'Assigned';
    case 'in_progress':
      return 'In Progress';
    case 'under_review':
      return 'Pending Verification';
    case 'resolved':
      return 'Resolved';
    case 'escalated':
      return 'Escalated';
    default:
      return 'Pending';
  }
}

function mapPortalStatusToIncident(status) {
  const s = String(status || '').toLowerCase();
  if (s === 'pending' || s === 'open') return INCIDENT_STATUS.OPEN;
  if (s === 'assigned') return INCIDENT_STATUS.ASSIGNED;
  if (s === 'in progress' || s === 'in_progress') return INCIDENT_STATUS.IN_PROGRESS;
  if (s === 'pending verification' || s === 'under_review') return INCIDENT_STATUS.UNDER_REVIEW;
  if (s === 'resolved') return INCIDENT_STATUS.RESOLVED;
  if (s === 'escalated') return INCIDENT_STATUS.ESCALATED;
  if (s === 'rejected') return INCIDENT_STATUS.REJECTED;
  return INCIDENT_STATUS.OPEN;
}

function mapCategoryToPortal(cat) {
  const c = String(cat || '').toLowerCase();
  if (c.includes('road') || c.includes('pothole')) return 'Road Damage';
  if (c.includes('garbage') || c.includes('sanitation') || c.includes('waste')) return 'Garbage Accumulation';
  if (c.includes('water')) return 'Water Leakage';
  if (c.includes('drain') || c.includes('flood')) return 'Drainage Problem';
  if (c.includes('electric') || c.includes('light')) return 'Streetlight Failure';
  return 'Public Infrastructure';
}

function toAbsoluteUrl(url, baseUrl = 'http://localhost:5000') {
  if (!url || url === '/uploads/no-image.png') return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  return `${baseUrl}${url.startsWith('/') ? '' : '/'}${url}`;
}

function formatIncidentAsPortalComplaint(inc, linkedComplaints = [], history = [], baseUrl = 'http://localhost:5000') {
  const isOverdue = Boolean(
    inc.is_overdue ||
      (inc.sla_due_at &&
        new Date(inc.sla_due_at).getTime() < Date.now() &&
        !['resolved', 'rejected'].includes(inc.status))
  );
  const priority = ['critical', 'high'].includes(inc.priority) ? 'High' : 'Low';
  const slaHours = SLA_HOURS_BY_PRIORITY[inc.priority] || 72;

  return {
    id: inc.incident_code || inc.id,
    dbId: inc.id,
    title: inc.title,
    description: inc.description || '',
    category: mapCategoryToPortal(inc.category),
    location: inc.address || `${inc.latitude.toFixed(4)}, ${inc.longitude.toFixed(4)}`,
    ward: inc.address || 'Municipal Ward',
    latitude: inc.latitude,
    longitude: inc.longitude,
    citizenDate: inc.created_at,
    aiPriority: priority,
    aiClassification: inc.category || 'other',
    aiConfidence: linkedComplaints[0]?.ai_confidence ?? 0.88,
    aiUrgencyExplanation: `Routed to ${inc.department_name || 'General'} with ${inc.priority} priority.`,
    departmentId: inc.department_id ? String(inc.department_id) : '',
    assignedDepartment: inc.department_name || 'General Municipal Services',
    assignedOfficerId: inc.assigned_officer_id || null,
    assignedOfficerName: inc.assigned_officer_name || null,
    status: mapIncidentStatusToPortal(inc.status, isOverdue),
    slaDays: Math.max(1, Math.round(slaHours / 24)),
    deadline: inc.sla_due_at || inc.created_at,
    resolvedAt: inc.resolved_at || undefined,
    citizenPhotos: linkedComplaints
      .map((c) => c.image_url)
      .filter((u) => Boolean(u) && u !== '/uploads/no-image.png')
      .map((u) => toAbsoluteUrl(u, baseUrl)),
    duplicateComplaintIds: linkedComplaints.map((c) => c.complaint_code),
    civicIssueId: inc.incident_code,
    isRecurring: linkedComplaints.length > 1,
    isEscalated: inc.status === 'escalated',
    escalationNotes: inc.escalation_level > 0 ? `Escalation level ${inc.escalation_level}` : undefined,
    evidence: inc.resolution_image_url
      ? {
          id: `EV-${inc.incident_code}`,
          complaintId: inc.incident_code,
          beforeImageUrl: toAbsoluteUrl(linkedComplaints[0]?.image_url || '', baseUrl),
          afterImageUrl: toAbsoluteUrl(inc.resolution_image_url, baseUrl),
          resolutionDescription: inc.resolution_notes || 'Resolution evidence uploaded',
          completionDate: inc.resolved_at || inc.updated_at,
          submittedBy: inc.assigned_officer_name || 'Assigned Officer',
          submittedAt: inc.updated_at,
          requiresCitizenConfirmation: false,
          verificationStatus: inc.status === 'resolved' ? 'Approved' : 'Pending Review',
        }
      : undefined,
    history: history.map((h) => ({
      id: String(h.id),
      timestamp: h.created_at,
      actor: h.actor_name || 'System',
      role: h.actor_role || 'system',
      action: `Status -> ${h.to_status}`,
      notes: h.note || undefined,
    })),
  };
}

async function listPortalComplaints(req, res, next) {
  try {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const incidents = await incidentModel.listIncidents({ limit: 100 });
    const formatted = await Promise.all(
      incidents.map(async (inc) => {
        const [linked, history] = await Promise.all([
          complaintModel.listByIncidentId(inc.id),
          complaintModel.getStatusHistoryForIncident(inc.id),
        ]);
        return formatIncidentAsPortalComplaint(inc, linked, history, baseUrl);
      })
    );
    return res.json(formatted);
  } catch (err) {
    return next(err);
  }
}

async function getPortalComplaintById(req, res, next) {
  try {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const inc = await incidentModel.findByIdOrCode(req.params.idOrCode);
    if (!inc) {
      return res.status(404).json({ error: 'Complaint/Incident not found' });
    }
    const [linked, history] = await Promise.all([
      complaintModel.listByIncidentId(inc.id),
      complaintModel.getStatusHistoryForIncident(inc.id),
    ]);
    return res.json(formatIncidentAsPortalComplaint(inc, linked, history, baseUrl));
  } catch (err) {
    return next(err);
  }
}

async function listOverduePortalComplaints(_req, res, next) {
  try {
    const incidents = await incidentModel.listIncidents({ overdueOnly: true, limit: 100 });
    const formatted = await Promise.all(
      incidents.map(async (inc) => {
        const linked = await complaintModel.listByIncidentId(inc.id);
        return formatIncidentAsPortalComplaint(inc, linked, []);
      })
    );
    return res.json(formatted);
  } catch (err) {
    return next(err);
  }
}

async function getPortalDepartments(_req, res, next) {
  try {
    const rows = await userModel.listDepartments();
    const formatted = rows.map((d) => ({
      id: String(d.id),
      name: d.name,
      code: d.code,
      headName: `${d.code} Department Head`,
      defaultSlaDays: 3,
    }));
    return res.json(formatted);
  } catch (err) {
    return next(err);
  }
}

async function getPortalOfficers(_req, res, next) {
  try {
    const rows = await userModel.listOfficers();
    const formatted = rows.map((o) => ({
      id: o.id,
      name: o.full_name,
      designation: o.role === 'admin' ? 'Portal Administrator' : 'Field Officer',
      departmentId: o.department_id ? String(o.department_id) : '',
      departmentName: o.department_name || 'General Municipal Services',
      email: o.email,
      assignedCount: 0,
      pendingCount: 0,
      resolvedCount: 0,
      avgResolutionHours: 24,
    }));
    return res.json(formatted);
  } catch (err) {
    return next(err);
  }
}

async function getPortalRecurringIssues(_req, res, next) {
  try {
    const incidents = await incidentModel.listIncidents({ limit: 100 });
    const recurring = [];
    for (const inc of incidents) {
      const linked = await complaintModel.listByIncidentId(inc.id);
      if (linked.length > 1) {
        recurring.push({
          civicIssueId: inc.incident_code,
          title: inc.title,
          category: mapCategoryToPortal(inc.category),
          location: inc.address || `${inc.latitude.toFixed(4)}, ${inc.longitude.toFixed(4)}`,
          ward: inc.address || 'Municipal Ward',
          latitude: inc.latitude,
          longitude: inc.longitude,
          previousComplaintIds: linked.slice(0, -1).map((c) => c.complaint_code),
          newComplaintId: linked[linked.length - 1].complaint_code,
          previousResolutionDate: inc.created_at,
          newComplaintDate: linked[linked.length - 1].created_at,
          daysBetweenResolutionAndRecurrence: 0,
          recurrenceCount: linked.length,
          departmentId: inc.department_id ? String(inc.department_id) : '',
          departmentName: inc.department_name || 'General',
          assignedOfficerName: inc.assigned_officer_name || 'Unassigned',
          alertLevel: linked.length >= 3 ? 'Critical' : 'High',
          investigationStatus: inc.status === 'resolved' ? 'Completed' : 'Pending Review',
          aiPatternSummary: `${linked.length} citizen reports linked to ${inc.incident_code}.`,
          previousBeforePhoto: toAbsoluteUrl(linked[0]?.image_url || ''),
          previousAfterPhoto: toAbsoluteUrl(inc.resolution_image_url || ''),
          newComplaintPhoto: toAbsoluteUrl(linked[linked.length - 1]?.image_url || ''),
          investigationNotes: [],
          escalatedToAuthority: inc.status === 'escalated',
        });
      }
    }
    return res.json(recurring);
  } catch (err) {
    return next(err);
  }
}

async function updatePortalRecurringIssue(req, res) {
  return res.json({
    ok: true,
    civicIssueId: req.params.civicIssueId,
    updated: req.body,
  });
}

async function getPortalAnalytics(_req, res, next) {
  try {
    const [summary, departments, categories] = await Promise.all([
      analyticsModel.getSummaryStats(),
      analyticsModel.getDepartmentBreakdown(),
      analyticsModel.getCategoryBreakdown(),
    ]);

    const total = summary.total_incidents || 0;
    const resolved = summary.resolved_incidents || 0;
    const avgDays = summary.avg_resolution_hours
      ? Number((Number(summary.avg_resolution_hours) / 24).toFixed(1))
      : 0;

    return res.json({
      monthlyTrends: [
        {
          month: 'Current',
          reported: total,
          resolved,
          overdue: summary.overdue_incidents || 0,
          recurring: summary.duplicate_linked_complaints || 0,
        },
      ],
      departmentStats: departments.map((d) => ({
        department: d.name,
        total: d.total_incidents,
        resolved: d.resolved_count,
        pending: Math.max(0, d.total_incidents - d.resolved_count),
        overdue: d.overdue_count,
        recurring: 0,
        avgResolutionDays: avgDays,
        durabilityRate: d.total_incidents > 0 ? Math.round((d.resolved_count / d.total_incidents) * 100) : 100,
      })),
      categoryBreakdown: categories.map((c) => ({
        name: mapCategoryToPortal(c.category),
        count: c.count,
      })),
      priorityBreakdown: [
        { name: 'High', count: summary.escalated_incidents || 0, color: '#ef4444' },
        {
          name: 'Low',
          count: Math.max(0, total - (summary.escalated_incidents || 0)),
          color: '#3b82f6',
        },
      ],
      durabilityTrend: [{ month: 'Current', durabilityPct: 90, recurrencePct: 10 }],
      avgResolutionDays: avgDays,
      recurrenceRatePct: total > 0 ? Math.round(((summary.duplicate_linked_complaints || 0) / total) * 100) : 0,
      durabilityRatePct: total > 0 ? Math.round((resolved / total) * 100) : 100,
    });
  } catch (err) {
    return next(err);
  }
}

async function assignPortalComplaint(req, res, next) {
  try {
    const incident = await incidentModel.findByIdOrCode(req.params.idOrCode);
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }
    const { officerId, departmentId = null, notes = null } = req.body;
    const assigned = await db.withTransaction(async (client) => {
      const updated = await incidentModel.assignOfficer(
        {
          incidentId: incident.id,
          officerId,
          departmentId: departmentId ? Number(departmentId) : null,
        },
        client
      );
      await complaintModel.addStatusHistory(
        {
          incidentId: incident.id,
          actorId: req.user.id,
          fromStatus: incident.status,
          toStatus: updated.status,
          note: notes || `Assigned via Government Portal`,
        },
        client
      );
      return updated;
    });
    return res.json({ ok: true, incident: assigned });
  } catch (err) {
    return next(err);
  }
}

async function notifyLinkedCitizens({ incident, title, message, type = 'complaint_update', client }) {
  const linkedComplaints = await complaintModel.listByIncidentId(incident.id);
  const notified = new Set();
  for (const c of linkedComplaints) {
    if (!notified.has(c.citizen_id)) {
      notified.add(c.citizen_id);
      await notificationModel.createNotification(
        {
          userId: c.citizen_id,
          incidentId: incident.id,
          complaintId: c.id,
          type,
          title,
          message: message || `Your complaint ${c.complaint_code} (${incident.incident_code}) was updated.`,
        },
        client
      );
    }
  }
}

async function updatePortalComplaintStatus(req, res, next) {
  try {
    const incident = await incidentModel.findByIdOrCode(req.params.idOrCode);
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }
    const nextStatus = mapPortalStatusToIncident(req.body.status);
    const updated = await db.withTransaction(async (client) => {
      const nextInc = await incidentModel.updateStatus(
        {
          incidentId: incident.id,
          status: nextStatus,
          resolutionNotes: req.body.notes || null,
        },
        client
      );
      if (nextStatus === INCIDENT_STATUS.RESOLVED) {
        await complaintModel.syncStatusForIncident(incident.id, COMPLAINT_STATUS.RESOLVED, client);
      } else if (nextStatus === INCIDENT_STATUS.IN_PROGRESS) {
        await complaintModel.syncStatusForIncident(incident.id, COMPLAINT_STATUS.IN_PROGRESS, client);
      } else if (nextStatus === INCIDENT_STATUS.REJECTED) {
        await complaintModel.syncStatusForIncident(incident.id, COMPLAINT_STATUS.REJECTED, client);
      }
      await complaintModel.addStatusHistory(
        {
          incidentId: incident.id,
          actorId: req.user.id,
          fromStatus: incident.status,
          toStatus: nextStatus,
          note: req.body.notes || `Updated via Government Portal`,
        },
        client
      );
      const friendlyStatus = nextStatus.replace(/_/g, ' ');
      await notifyLinkedCitizens({
        incident,
        type: nextStatus === INCIDENT_STATUS.RESOLVED ? 'work_completed' : 'complaint_update',
        title:
          nextStatus === INCIDENT_STATUS.RESOLVED
            ? `Work Completed: ${incident.incident_code}`
            : `${incident.incident_code} updated to ${friendlyStatus}`,
        message:
          req.body.notes ||
          (nextStatus === INCIDENT_STATUS.RESOLVED
            ? `Your reported issue (${incident.title}) has been resolved by the municipal team.`
            : `Status of ${incident.incident_code} is now ${friendlyStatus}.`),
        client,
      });
      return nextInc;
    });
    return res.json({ ok: true, incident: updated });
  } catch (err) {
    return next(err);
  }
}

async function submitPortalEvidence(req, res, next) {
  try {
    const incident = await incidentModel.findByIdOrCode(req.params.idOrCode);
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }
    const { resolutionDescription, afterImageUrl, requiresCitizenConfirmation } = req.body;
    const nextStatus =
      requiresCitizenConfirmation === false
        ? INCIDENT_STATUS.RESOLVED
        : INCIDENT_STATUS.UNDER_REVIEW;

    const updated = await db.withTransaction(async (client) => {
      const nextInc = await incidentModel.updateStatus(
        {
          incidentId: incident.id,
          status: nextStatus,
          resolutionNotes: resolutionDescription || 'Resolution evidence submitted',
          resolutionImageUrl: afterImageUrl || null,
        },
        client
      );
      if (nextStatus === INCIDENT_STATUS.RESOLVED) {
        await complaintModel.syncStatusForIncident(incident.id, COMPLAINT_STATUS.RESOLVED, client);
      }
      await complaintModel.addStatusHistory(
        {
          incidentId: incident.id,
          actorId: req.user.id,
          fromStatus: incident.status,
          toStatus: nextStatus,
          note: resolutionDescription || 'Resolution evidence submitted',
        },
        client
      );
      await notifyLinkedCitizens({
        incident,
        type: 'work_completed',
        title: `Work Completed: ${incident.incident_code}`,
        message:
          resolutionDescription ||
          `Field repair evidence has been uploaded for ${incident.incident_code} (${incident.title}).`,
        client,
      });
      return nextInc;
    });
    return res.json({ ok: true, incident: updated });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  formatIncidentAsPortalComplaint,
  listPortalComplaints,
  getPortalComplaintById,
  listOverduePortalComplaints,
  getPortalDepartments,
  getPortalOfficers,
  getPortalRecurringIssues,
  updatePortalRecurringIssue,
  getPortalAnalytics,
  assignPortalComplaint,
  updatePortalComplaintStatus,
  submitPortalEvidence,
};
