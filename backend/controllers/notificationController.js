const notificationModel = require('../models/notificationModel');

async function getMyNotifications(req, res, next) {
  try {
    const unreadOnly = req.query.unreadOnly === 'true';
    const notifications = await notificationModel.listForUser(req.user.id, unreadOnly);
    return res.json({ notifications });
  } catch (err) {
    return next(err);
  }
}

async function markRead(req, res, next) {
  try {
    const updated = await notificationModel.markAsRead(req.params.id, req.user.id);
    if (!updated) {
      return res.status(404).json({ error: 'Notification not found' });
    }
    return res.json({ notification: updated });
  } catch (err) {
    return next(err);
  }
}

async function markAllRead(req, res, next) {
  try {
    await notificationModel.markAllAsRead(req.user.id);
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getMyNotifications,
  markRead,
  markAllRead,
};
