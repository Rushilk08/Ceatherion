const db = require('../config/db');
const { PRIORITY } = require('../config/constants');
const incidentModel = require('../models/incidentModel');
const complaintModel = require('../models/complaintModel');
const notificationModel = require('../models/notificationModel');
const userModel = require('../models/userModel');

function nextEscalatedPriority(current) {
  if (current === PRIORITY.LOW) return PRIORITY.MEDIUM;
  if (current === PRIORITY.MEDIUM) return PRIORITY.HIGH;
  return PRIORITY.CRITICAL;
}

/**
 * Checks for incidents past their SLA deadline and escalates them.
 */
async function runEscalationCheck() {
  const overdue = await incidentModel.findOverdueForEscalation();
  if (overdue.length === 0) return { escalatedCount: 0 };

  const officers = await userModel.listOfficers();
  let escalatedCount = 0;

  for (const incident of overdue) {
    const newPriority = nextEscalatedPriority(incident.priority);

    await db.withTransaction(async (client) => {
      await incidentModel.markEscalated(incident.id, newPriority, client);
      await complaintModel.addStatusHistory(
        {
          incidentId: incident.id,
          fromStatus: incident.status,
          toStatus: 'escalated',
          note: `SLA overdue; auto-escalated priority from ${incident.priority} to ${newPriority}`,
        },
        client
      );

      const targetUsers = officers.filter(
        (u) => u.role === 'admin' || u.department_id === incident.department_id
      );

      for (const user of targetUsers) {
        await notificationModel.createNotification(
          {
            userId: user.id,
            incidentId: incident.id,
            type: 'incident_escalated',
            title: `Overdue Escalation: ${incident.incident_code}`,
            message: `${incident.incident_code} (${incident.title}) missed SLA and was escalated to ${newPriority}.`,
          },
          client
        );
      }
    });

    escalatedCount += 1;
  }

  return { escalatedCount };
}

function startEscalationScheduler() {
  const minutes = Number(process.env.ESCALATION_CHECK_INTERVAL_MINUTES || 15);
  const intervalMs = Math.max(minutes, 1) * 60 * 1000;

  const timer = setInterval(() => {
    runEscalationCheck().catch((err) => {
      console.error('Escalation check error:', err.message);
    });
  }, intervalMs);

  // Do not block process exit in tests/CLI
  if (typeof timer.unref === 'function') timer.unref();
  return timer;
}

module.exports = {
  nextEscalatedPriority,
  runEscalationCheck,
  startEscalationScheduler,
};
