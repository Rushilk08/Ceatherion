const { CATEGORY_TO_DEPARTMENT, SLA_HOURS_BY_PRIORITY } = require('../config/constants');
const userModel = require('../models/userModel');

function getDepartmentCodeForCategory(category) {
  const normalized = String(category || 'other').trim().toLowerCase();
  return CATEGORY_TO_DEPARTMENT[normalized] || 'GENERAL';
}

function calculateSlaDueAt(priority, fromDate = new Date()) {
  const hours = SLA_HOURS_BY_PRIORITY[priority] || SLA_HOURS_BY_PRIORITY.medium;
  return new Date(fromDate.getTime() + hours * 60 * 60 * 1000);
}

async function resolveDepartmentForCategory(category) {
  const code = getDepartmentCodeForCategory(category);
  const dept = await userModel.findDepartmentByCode(code);
  if (dept) return dept;
  return userModel.findDepartmentByCode('GENERAL');
}

module.exports = {
  getDepartmentCodeForCategory,
  calculateSlaDueAt,
  resolveDepartmentForCategory,
};
