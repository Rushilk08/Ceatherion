const express = require('express');
const incidentController = require('../controllers/incidentController');
const { authenticate, requireRole } = require('../middleware/auth');
const { uploadImage } = require('../middleware/upload');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.use(authenticate);

router.get('/', requireRole(ROLES.OFFICER, ROLES.ADMIN), incidentController.listIncidents);
router.get('/:idOrCode', incidentController.getIncidentDetails);
router.patch(
  '/:idOrCode/assign',
  requireRole(ROLES.OFFICER, ROLES.ADMIN),
  incidentController.assignOfficer
);
router.patch(
  '/:idOrCode/status',
  requireRole(ROLES.OFFICER, ROLES.ADMIN),
  uploadImage.single('resolutionImage'),
  incidentController.updateIncidentStatus
);

module.exports = router;
