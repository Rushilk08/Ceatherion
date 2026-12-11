const express = require('express');
const complaintController = require('../controllers/complaintController');
const portalController = require('../controllers/portalController');
const { authenticate, requireRole } = require('../middleware/auth');
const { uploadImage } = require('../middleware/upload');
const { ROLES } = require('../config/constants');

const router = express.Router();

// Pre-submission AI photo authenticity (Real vs Fake) & auto-fill endpoint
router.post('/analyze', uploadImage.single('image'), complaintController.analyzeComplaintDraft);

router.use(authenticate);

// Citizen submission & tracking
router.post('/', uploadImage.single('image'), complaintController.createComplaint);
router.get('/my', complaintController.getMyComplaints);
router.patch('/:idOrCode/confirm', complaintController.confirmComplaintReview);

// Government Portal (Member 4) complaint/incident management endpoints
router.get('/', requireRole(ROLES.OFFICER, ROLES.ADMIN), portalController.listPortalComplaints);
router.put(
  '/:idOrCode/assign',
  requireRole(ROLES.OFFICER, ROLES.ADMIN),
  portalController.assignPortalComplaint
);
router.put(
  '/:idOrCode/status',
  requireRole(ROLES.OFFICER, ROLES.ADMIN),
  portalController.updatePortalComplaintStatus
);
router.post(
  '/:idOrCode/evidence',
  requireRole(ROLES.OFFICER, ROLES.ADMIN),
  portalController.submitPortalEvidence
);

router.get('/:idOrCode', complaintController.getComplaintByCode);

module.exports = router;
