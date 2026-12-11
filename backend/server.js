require('dotenv').config();
const app = require('./app');
const { startEscalationScheduler } = require('./services/escalationService');

const PORT = Number(process.env.PORT || 5000);

const server = app.listen(PORT, () => {
  console.log(`CivicAI Backend listening on http://localhost:${PORT}`);
  startEscalationScheduler();
});

process.on('SIGTERM', () => {
  server.close(() => process.exit(0));
});
