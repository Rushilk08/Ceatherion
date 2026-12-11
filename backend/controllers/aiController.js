const { checkAiServiceHealth } = require('../services/aiService');

/**
 * Callback endpoint for Member 2's ai-service RoutingService
 * (`POST {MAIN_BACKEND_URL}/api/ai/complaint-analysis-result`).
 */
async function receiveAiAnalysisResult(req, res) {
  const payload = req.body || {};
  if (!payload.complaint_id) {
    return res.status(400).json({ error: 'complaint_id is required' });
  }

  return res.status(200).json({
    accepted: true,
    complaint_id: payload.complaint_id,
    department: payload.department || null,
    priority: payload.priority || null,
    received_at: new Date().toISOString(),
  });
}

async function getAiHealth(_req, res) {
  const status = await checkAiServiceHealth();
  return res.status(status.reachable ? 200 : 503).json(status);
}

module.exports = {
  receiveAiAnalysisResult,
  getAiHealth,
};
