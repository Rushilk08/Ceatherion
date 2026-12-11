const db = require('../config/db');

async function getSummaryStats() {
  const { rows } = await db.query(`
    SELECT
      (SELECT COUNT(*)::int FROM complaints) AS total_complaints,
      (SELECT COUNT(*)::int FROM complaints WHERE duplicate_match_type != 'none') AS duplicate_linked_complaints,
      (SELECT COUNT(*)::int FROM incidents) AS total_incidents,
      (SELECT COUNT(*)::int FROM incidents WHERE status IN ('open', 'under_review', 'assigned', 'in_progress')) AS active_incidents,
      (SELECT COUNT(*)::int FROM incidents WHERE status = 'resolved') AS resolved_incidents,
      (SELECT COUNT(*)::int FROM incidents WHERE status = 'escalated') AS escalated_incidents,
      (SELECT COUNT(*)::int FROM incidents WHERE sla_due_at < NOW() AND status NOT IN ('resolved', 'rejected')) AS overdue_incidents,
      (SELECT ROUND(AVG(EXTRACT(EPOCH FROM (resolved_at - created_at)) / 3600.0)::numeric, 2)
       FROM incidents WHERE resolved_at IS NOT NULL) AS avg_resolution_hours
  `);
  return rows[0];
}

async function getDepartmentBreakdown() {
  const { rows } = await db.query(`
    SELECT d.id, d.code, d.name,
      COUNT(i.id)::int AS total_incidents,
      COUNT(i.id) FILTER (WHERE i.status = 'resolved')::int AS resolved_count,
      COUNT(i.id) FILTER (WHERE i.status = 'escalated')::int AS escalated_count,
      COUNT(i.id) FILTER (WHERE i.sla_due_at < NOW() AND i.status NOT IN ('resolved', 'rejected'))::int AS overdue_count
    FROM departments d
    LEFT JOIN incidents i ON i.department_id = d.id
    GROUP BY d.id, d.code, d.name
    ORDER BY total_incidents DESC, d.id ASC
  `);
  return rows;
}

async function getCategoryBreakdown() {
  const { rows } = await db.query(`
    SELECT category, COUNT(*)::int AS count
    FROM incidents
    GROUP BY category
    ORDER BY count DESC
  `);
  return rows;
}

module.exports = {
  getSummaryStats,
  getDepartmentBreakdown,
  getCategoryBreakdown,
};
