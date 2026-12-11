const express = require('express');
const analyticsController = require('../controllers/analyticsController');
const { authenticate, requireRole } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.get(
  '/dashboard',
  authenticate,
  requireRole(ROLES.OFFICER, ROLES.ADMIN),
  analyticsController.getDashboardAnalytics
);

module.exports = router;
