const express = require('express');
const aiController = require('../controllers/aiController');

const router = express.Router();

router.get('/health', aiController.getAiHealth);
router.post('/complaint-analysis-result', aiController.receiveAiAnalysisResult);

module.exports = router;
