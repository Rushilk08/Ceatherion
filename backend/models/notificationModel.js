const db = require('../config/db');

async function createNotification({ userId, incidentId = null, complaintId = null, type, title, message }, client = db) {
  const { rows } = await client.query(
    `INSERT INTO notifications (user_id, incident_id, complaint_id, type, title, message)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [userId, incidentId, complaintId, type, title, message]
  );
  return rows[0];
}

async function listForUser(userId, unreadOnly = false) {
  const filter = unreadOnly ? 'AND is_read = FALSE' : '';
  const { rows } = await db.query(
    `SELECT * FROM notifications
     WHERE user_id = $1 ${filter}
     ORDER BY created_at DESC
     LIMIT 50`,
    [userId]
  );
  return rows;
}

async function markAsRead(notificationId, userId) {
  const { rows } = await db.query(
    `UPDATE notifications
     SET is_read = TRUE
     WHERE id = $1 AND user_id = $2
     RETURNING *`,
    [notificationId, userId]
  );
  return rows[0] || null;
}

async function markAllAsRead(userId) {
  await db.query('UPDATE notifications SET is_read = TRUE WHERE user_id = $1 AND is_read = FALSE', [
    userId,
  ]);
}

module.exports = {
  createNotification,
  listForUser,
  markAsRead,
  markAllAsRead,
};
