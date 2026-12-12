const express = require('express');
const portalController = require('../controllers/portalController');
const notificationController = require('../controllers/notificationController');
const { authenticate, requireRole } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.get('/departments', portalController.getPortalDepartments);

router.get(
  '/officers',
  authenticate,
  requireRole(ROLES.OFFICER, ROLES.ADMIN),
  portalController.getPortalOfficers
);

router.get(
  '/overdue-complaints',
  authenticate,
  requireRole(ROLES.OFFICER, ROLES.ADMIN),
  portalController.listOverduePortalComplaints
);

router.get(
  '/recurring-issues',
  authenticate,
  requireRole(ROLES.OFFICER, ROLES.ADMIN),
  portalController.getPortalRecurringIssues
);

router.put(
  '/recurring-issues/:civicIssueId',
  authenticate,
  requireRole(ROLES.OFFICER, ROLES.ADMIN),
  portalController.updatePortalRecurringIssue
);

router.get(
  '/analytics',
  authenticate,
  requireRole(ROLES.OFFICER, ROLES.ADMIN),
  portalController.getPortalAnalytics
);

// PUT alias for Government Portal notification read
router.put('/notifications/:id/read', authenticate, notificationController.markRead);

module.exports = router;
