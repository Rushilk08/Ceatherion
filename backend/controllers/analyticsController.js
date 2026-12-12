const analyticsModel = require('../models/analyticsModel');
const incidentModel = require('../models/incidentModel');

async function getDashboardAnalytics(_req, res, next) {
  try {
    const [summary, departments, categories, overdueIncidents] = await Promise.all([
      analyticsModel.getSummaryStats(),
      analyticsModel.getDepartmentBreakdown(),
      analyticsModel.getCategoryBreakdown(),
      incidentModel.listIncidents({ overdueOnly: true, limit: 25 }),
    ]);

    return res.json({
      summary,
      departments,
      categories,
      overdueIncidents,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getDashboardAnalytics,
};
