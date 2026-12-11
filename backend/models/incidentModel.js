const db = require('../config/db');
const { DUPLICATE_MATCH_CONFIG } = require('../config/constants');

async function generateIncidentCode(client = db) {
  const { rows } = await client.query("SELECT nextval('incident_code_seq') AS seq");
  const num = String(rows[0].seq).padStart(3, '0');
  return `INC-${num}`;
}

async function createIncident(
  {
    title,
    category,
    description,
    priority,
    status = 'open',
    departmentId,
    latitude,
    longitude,
    address = null,
    slaDueAt,
  },
  client = db
) {
  const incidentCode = await generateIncidentCode(client);
  const { rows } = await client.query(
    `INSERT INTO incidents (
       incident_code, title, category, description, priority, status,
       department_id, latitude, longitude, address, sla_due_at
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING *`,
    [
      incidentCode,
      title,
      category,
      description,
      priority,
      status,
      departmentId,
      latitude,
      longitude,
      address,
      slaDueAt,
    ]
  );
  return rows[0];
}

async function findByIdOrCode(idOrCode) {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrCode);
  const field = isUuid ? 'i.id' : 'i.incident_code';
  const { rows } = await db.query(
    `SELECT i.*, d.code AS department_code, d.name AS department_name,
            u.full_name AS assigned_officer_name, u.email AS assigned_officer_email
     FROM incidents i
     LEFT JOIN departments d ON i.department_id = d.id
     LEFT JOIN users u ON i.assigned_officer_id = u.id
     WHERE ${field} = $1
     LIMIT 1`,
    [idOrCode]
  );
  return rows[0] || null;
}

/**
 * Find active nearby incidents for Haversine GPS + category + time duplicate matching.
 */
async function findNearbyIncidents({
  latitude,
  longitude,
  category = null,
  maxDistanceMeters = DUPLICATE_MATCH_CONFIG.MAX_DISTANCE_METERS,
  lookbackHours = DUPLICATE_MATCH_CONFIG.LOOKBACK_HOURS,
}) {
  const { rows } = await db.query(
    `SELECT * FROM (
       SELECT i.*,
         (6371000 * acos(
           LEAST(1.0, GREATEST(-1.0,
             cos(radians($1)) * cos(radians(i.latitude)) *
             cos(radians(i.longitude) - radians($2)) +
             sin(radians($1)) * sin(radians(i.latitude))
           ))
         )) AS distance_meters
       FROM incidents i
       WHERE i.status NOT IN ('resolved', 'rejected')
         AND i.created_at >= NOW() - ($3 || ' hours')::interval
         AND ($4::text IS NULL OR i.category = $4)
     ) sub
     WHERE sub.distance_meters <= $5
     ORDER BY sub.distance_meters ASC, sub.created_at DESC
     LIMIT 10`,
    [latitude, longitude, String(lookbackHours), category, maxDistanceMeters]
  );
  return rows;
}

async function listIncidents({
  departmentId = null,
  status = null,
  priority = null,
  overdueOnly = false,
  assignedOfficerId = null,
  limit = 50,
  offset = 0,
}) {
  const params = [];
  const conditions = [];

  if (departmentId) {
    params.push(departmentId);
    conditions.push(`i.department_id = $${params.length}`);
  }
  if (status) {
    params.push(status);
    conditions.push(`i.status = $${params.length}`);
  }
  if (priority) {
    params.push(priority);
    conditions.push(`i.priority = $${params.length}`);
  }
  if (assignedOfficerId) {
    params.push(assignedOfficerId);
    conditions.push(`i.assigned_officer_id = $${params.length}`);
  }
  if (overdueOnly) {
    conditions.push(`i.sla_due_at < NOW() AND i.status NOT IN ('resolved', 'rejected')`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  params.push(limit, offset);

  const { rows } = await db.query(
    `SELECT i.*,
            d.code AS department_code,
            d.name AS department_name,
            u.full_name AS assigned_officer_name,
            COUNT(c.id)::int AS complaint_count,
            (i.sla_due_at IS NOT NULL AND i.sla_due_at < NOW() AND i.status NOT IN ('resolved', 'rejected')) AS is_overdue
     FROM incidents i
     LEFT JOIN departments d ON i.department_id = d.id
     LEFT JOIN users u ON i.assigned_officer_id = u.id
     LEFT JOIN complaints c ON c.incident_id = i.id
     ${whereClause}
     GROUP BY i.id, d.code, d.name, u.full_name
     ORDER BY
       CASE i.priority
         WHEN 'critical' THEN 1
         WHEN 'high' THEN 2
         WHEN 'medium' THEN 3
         ELSE 4
       END,
       i.created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
  return rows;
}

async function assignOfficer({ incidentId, officerId, departmentId = null }, client = db) {
  const { rows } = await client.query(
    `UPDATE incidents
     SET assigned_officer_id = $2,
         department_id = COALESCE($3, department_id),
         status = CASE WHEN status IN ('open', 'under_review') THEN 'assigned' ELSE status END,
         updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [incidentId, officerId, departmentId]
  );
  return rows[0] || null;
}

async function updateStatus(
  { incidentId, status, resolutionNotes = null, resolutionImageUrl = null },
  client = db
) {
  const resolvedAtSql = status === 'resolved' ? 'NOW()' : 'resolved_at';
  const { rows } = await client.query(
    `UPDATE incidents
     SET status = $2,
         resolution_notes = COALESCE($3, resolution_notes),
         resolution_image_url = COALESCE($4, resolution_image_url),
         resolved_at = ${resolvedAtSql},
         updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [incidentId, status, resolutionNotes, resolutionImageUrl]
  );
  return rows[0] || null;
}

async function findOverdueForEscalation() {
  const { rows } = await db.query(
    `SELECT i.*, d.name AS department_name
     FROM incidents i
     LEFT JOIN departments d ON i.department_id = d.id
     WHERE i.sla_due_at < NOW()
       AND i.status NOT IN ('resolved', 'rejected', 'escalated')
     ORDER BY i.sla_due_at ASC`
  );
  return rows;
}

async function markEscalated(incidentId, newPriority, client = db) {
  const { rows } = await client.query(
    `UPDATE incidents
     SET status = 'escalated',
         priority = $2,
         escalated_at = NOW(),
         escalation_level = escalation_level + 1,
         updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [incidentId, newPriority]
  );
  return rows[0] || null;
}

module.exports = {
  createIncident,
  findByIdOrCode,
  findNearbyIncidents,
  listIncidents,
  assignOfficer,
  updateStatus,
  findOverdueForEscalation,
  markEscalated,
};
