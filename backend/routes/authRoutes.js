const express = require('express');
const authController = require('../controllers/authController');
const { authenticate, requireRole } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', authenticate, authController.me);
router.get('/departments', authController.getDepartments);
router.get('/officers', authenticate, requireRole(ROLES.OFFICER, ROLES.ADMIN), authController.getOfficers);

module.exports = router;
