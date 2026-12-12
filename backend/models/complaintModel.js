const db = require('../config/db');

async function generateComplaintCode(client = db) {
  const { rows } = await client.query("SELECT nextval('complaint_code_seq') AS seq");
  const num = String(rows[0].seq).padStart(3, '0');
  return `CIV-${num}`;
}

async function createComplaint(data, client = db) {
  const complaintCode = await generateComplaintCode(client);
  const { rows } = await client.query(
    `INSERT INTO complaints (
       complaint_code, incident_id, citizen_id, title, user_description,
       ai_category, ai_description, ai_priority, ai_confidence, ai_raw_response,
       capture_source, image_url, image_sha256, image_phash, image_metadata,
       authenticity_flags, duplicate_match_type, duplicate_score,
       latitude, longitude, gps_accuracy_meters, captured_at, address,
       language, status, citizen_confirmed
     )
     VALUES (
       $1, $2, $3, $4, $5,
       $6, $7, $8, $9, $10,
       $11, $12, $13, $14, $15,
       $16, $17, $18,
       $19, $20, $21, $22, $23,
       $24, $25, $26
     )
     RETURNING *`,
    [
      complaintCode,
      data.incidentId || null,
      data.citizenId,
      data.title || null,
      data.userDescription || null,
      data.aiCategory || null,
      data.aiDescription || null,
      data.aiPriority || null,
      data.aiConfidence ?? null,
      data.aiRawResponse ? JSON.stringify(data.aiRawResponse) : null,
      data.captureSource || 'camera',
      data.imageUrl,
      data.imageSha256 || null,
      data.imagePhash || null,
      data.imageMetadata ? JSON.stringify(data.imageMetadata) : null,
      JSON.stringify(data.authenticityFlags || []),
      data.duplicateMatchType || 'none',
      data.duplicateScore ?? null,
      data.latitude,
      data.longitude,
      data.gpsAccuracyMeters ?? null,
      data.capturedAt || new Date().toISOString(),
      data.address || null,
      data.language || 'en',
      data.status || 'submitted',
      data.citizenConfirmed ?? true,
    ]
  );
  return rows[0];
}

async function findByExactSha256(sha256) {
  if (!sha256) return null;
  const { rows } = await db.query(
    `SELECT c.*, i.incident_code, i.status AS incident_status
     FROM complaints c
     LEFT JOIN incidents i ON c.incident_id = i.id
     WHERE c.image_sha256 = $1
     ORDER BY c.created_at DESC
     LIMIT 1`,
    [sha256]
  );
  return rows[0] || null;
}

async function findRecentPhashes(limit = 200) {
  const { rows } = await db.query(
    `SELECT c.id, c.complaint_code, c.incident_id, c.image_phash, i.incident_code, i.status AS incident_status
     FROM complaints c
     LEFT JOIN incidents i ON c.incident_id = i.id
     WHERE c.image_phash IS NOT NULL
     ORDER BY c.created_at DESC
     LIMIT $1`,
    [limit]
  );
  return rows;
}

async function listByCitizen(citizenId) {
  const { rows } = await db.query(
    `SELECT c.*, i.incident_code, i.status AS incident_status, i.priority AS incident_priority,
            i.resolution_notes, i.resolution_image_url, i.resolved_at,
            d.code AS department_code, d.name AS department_name
     FROM complaints c
     LEFT JOIN incidents i ON c.incident_id = i.id
     LEFT JOIN departments d ON i.department_id = d.id
     WHERE c.citizen_id = $1
     ORDER BY c.created_at DESC`,
    [citizenId]
  );
  return rows;
}

async function listByIncidentId(incidentId) {
  const { rows } = await db.query(
    `SELECT c.*, u.full_name AS citizen_name, u.email AS citizen_email
     FROM complaints c
     JOIN users u ON c.citizen_id = u.id
     WHERE c.incident_id = $1
     ORDER BY c.created_at ASC`,
    [incidentId]
  );
  return rows;
}

async function findByIdOrCode(idOrCode) {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrCode);
  const field = isUuid ? 'c.id' : 'c.complaint_code';
  const { rows } = await db.query(
    `SELECT c.*, i.incident_code, i.status AS incident_status, i.priority AS incident_priority,
            i.resolution_notes, i.resolution_image_url, i.resolved_at,
            d.code AS department_code, d.name AS department_name
     FROM complaints c
     LEFT JOIN incidents i ON c.incident_id = i.id
     LEFT JOIN departments d ON i.department_id = d.id
     WHERE ${field} = $1
     LIMIT 1`,
    [idOrCode]
  );
  return rows[0] || null;
}

async function updateComplaintReview({ complaintId, citizenId, title, userDescription, status = 'submitted' }) {
  const { rows } = await db.query(
    `UPDATE complaints
     SET title = COALESCE($3, title),
         user_description = COALESCE($4, user_description),
         status = $5,
         citizen_confirmed = TRUE,
         updated_at = NOW()
     WHERE id = $1 AND citizen_id = $2
     RETURNING *`,
    [complaintId, citizenId, title, userDescription, status]
  );
  return rows[0] || null;
}

async function syncStatusForIncident(incidentId, complaintStatus, client = db) {
  await client.query(
    `UPDATE complaints
     SET status = $2, updated_at = NOW()
     WHERE incident_id = $1 AND status NOT IN ('rejected')`,
    [incidentId, complaintStatus]
  );
}

async function addStatusHistory({ incidentId = null, complaintId = null, actorId = null, fromStatus = null, toStatus, note = null }, client = db) {
  await client.query(
    `INSERT INTO status_history (incident_id, complaint_id, actor_id, from_status, to_status, note)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [incidentId, complaintId, actorId, fromStatus, toStatus, note]
  );
}

async function getStatusHistoryForIncident(incidentId) {
  const { rows } = await db.query(
    `SELECT sh.*, u.full_name AS actor_name, u.role AS actor_role
     FROM status_history sh
     LEFT JOIN users u ON sh.actor_id = u.id
     WHERE sh.incident_id = $1
     ORDER BY sh.created_at ASC`,
    [incidentId]
  );
  return rows;
}

async function deleteById(complaintId, client = db) {
  const { rows } = await client.query(
    'DELETE FROM complaints WHERE id = $1 RETURNING id, incident_id, complaint_code',
    [complaintId]
  );
  return rows[0] || null;
}

async function countByIncidentId(incidentId, client = db) {
  const { rows } = await client.query(
    'SELECT COUNT(*)::int AS count FROM complaints WHERE incident_id = $1',
    [incidentId]
  );
  return rows[0]?.count || 0;
}

module.exports = {
  createComplaint,
  findByExactSha256,
  findRecentPhashes,
  listByCitizen,
  listByIncidentId,
  findByIdOrCode,
  updateComplaintReview,
  syncStatusForIncident,
  addStatusHistory,
  getStatusHistoryForIncident,
  deleteById,
  countByIncidentId,
};
