const db = require('../config/db');
const { INCIDENT_STATUS, COMPLAINT_STATUS } = require('../config/constants');
const incidentModel = require('../models/incidentModel');
const complaintModel = require('../models/complaintModel');
const notificationModel = require('../models/notificationModel');
const userModel = require('../models/userModel');

async function listIncidents(req, res, next) {
  try {
    const {
      departmentId,
      status,
      priority,
      overdueOnly,
      assignedToMe,
      limit = 50,
      offset = 0,
    } = req.query;

    const effectiveDeptId =
      departmentId
        ? Number(departmentId)
        : req.user.role === 'officer' && req.user.departmentId
          ? req.user.departmentId
          : null;

    const incidents = await incidentModel.listIncidents({
      departmentId: effectiveDeptId,
      status: status || null,
      priority: priority || null,
      overdueOnly: overdueOnly === 'true',
      assignedOfficerId: assignedToMe === 'true' ? req.user.id : null,
      limit: Math.min(Number(limit) || 50, 200),
      offset: Number(offset) || 0,
    });

    return res.json({ incidents });
  } catch (err) {
    return next(err);
  }
}

async function getIncidentDetails(req, res, next) {
  try {
    const incident = await incidentModel.findByIdOrCode(req.params.idOrCode);
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    const [complaints, history] = await Promise.all([
      complaintModel.listByIncidentId(incident.id),
      complaintModel.getStatusHistoryForIncident(incident.id),
    ]);

    return res.json({ incident, complaints, history });
  } catch (err) {
    return next(err);
  }
}

async function assignOfficer(req, res, next) {
  try {
    const { officerId, departmentId = null } = req.body;
    if (!officerId) {
      return res.status(400).json({ error: 'officerId is required' });
    }

    const incident = await incidentModel.findByIdOrCode(req.params.idOrCode);
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    const officer = await userModel.findById(officerId);
    if (!officer || !['officer', 'admin'].includes(officer.role)) {
      return res.status(400).json({ error: 'Target user must be an active officer or admin' });
    }

    const updated = await db.withTransaction(async (client) => {
      const assigned = await incidentModel.assignOfficer(
        {
          incidentId: incident.id,
          officerId,
          departmentId: departmentId ? Number(departmentId) : officer.department_id,
        },
        client
      );

      await complaintModel.addStatusHistory(
        {
          incidentId: incident.id,
          actorId: req.user.id,
          fromStatus: incident.status,
          toStatus: assigned.status,
          note: `Assigned to officer ${officer.full_name}`,
        },
        client
      );

      await notificationModel.createNotification(
        {
          userId: officer.id,
          incidentId: incident.id,
          type: 'incident_assigned',
          title: `Assigned ${incident.incident_code}`,
          message: `You have been assigned to incident ${incident.incident_code} (${incident.title}).`,
        },
        client
      );

      return assigned;
    });

    return res.json({ incident: updated });
  } catch (err) {
    return next(err);
  }
}

async function updateIncidentStatus(req, res, next) {
  try {
    const { status, resolutionNotes = null } = req.body;
    const allowedStatuses = Object.values(INCIDENT_STATUS);
    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({ error: `Invalid status. Allowed: ${allowedStatuses.join(', ')}` });
    }

    const incident = await incidentModel.findByIdOrCode(req.params.idOrCode);
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    const resolutionImageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const updated = await db.withTransaction(async (client) => {
      const nextIncident = await incidentModel.updateStatus(
        {
          incidentId: incident.id,
          status,
          resolutionNotes,
          resolutionImageUrl,
        },
        client
      );

      // Propagate status to linked citizen complaints
      const mappedComplaintStatus =
        status === INCIDENT_STATUS.RESOLVED
          ? COMPLAINT_STATUS.RESOLVED
          : status === INCIDENT_STATUS.REJECTED
            ? COMPLAINT_STATUS.REJECTED
            : status === INCIDENT_STATUS.IN_PROGRESS
              ? COMPLAINT_STATUS.IN_PROGRESS
              : null;

      if (mappedComplaintStatus) {
        await complaintModel.syncStatusForIncident(incident.id, mappedComplaintStatus, client);
      }

      await complaintModel.addStatusHistory(
        {
          incidentId: incident.id,
          actorId: req.user.id,
          fromStatus: incident.status,
          toStatus: status,
          note: resolutionNotes || `Status updated to ${status}`,
        },
        client
      );

      // Notify all citizens whose complaints are linked to this incident
      const linkedComplaints = await complaintModel.listByIncidentId(incident.id);
      const notifiedCitizens = new Set();
      for (const c of linkedComplaints) {
        if (!notifiedCitizens.has(c.citizen_id)) {
          notifiedCitizens.add(c.citizen_id);
          await notificationModel.createNotification(
            {
              userId: c.citizen_id,
              incidentId: incident.id,
              complaintId: c.id,
              type: 'incident_status_updated',
              title: `${incident.incident_code} is now ${status.replace(/_/g, ' ')}`,
              message:
                resolutionNotes ||
                `Your complaint ${c.complaint_code} (linked to ${incident.incident_code}) was updated to ${status}.`,
            },
            client
          );
        }
      }

      return nextIncident;
    });

    return res.json({ incident: updated });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listIncidents,
  getIncidentDetails,
  assignOfficer,
  updateIncidentStatus,
};
