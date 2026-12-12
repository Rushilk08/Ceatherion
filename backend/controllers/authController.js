const bcrypt = require('bcryptjs');
const userModel = require('../models/userModel');
const { signToken } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

async function register(req, res, next) {
  try {
    const {
      fullName,
      email,
      password,
      phone = null,
      role = ROLES.CITIZEN,
      preferredLanguage = 'en',
      departmentCode = null,
    } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ error: 'fullName, email, and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    if (![ROLES.CITIZEN, ROLES.OFFICER].includes(role)) {
      return res.status(400).json({ error: 'Role must be citizen or officer' });
    }

    const existing = await userModel.findByEmail(email);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    let departmentId = null;
    if (role === ROLES.OFFICER && departmentCode) {
      const dept = await userModel.findDepartmentByCode(departmentCode.toUpperCase());
      if (!dept) {
        return res.status(400).json({ error: `Unknown departmentCode: ${departmentCode}` });
      }
      departmentId = dept.id;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await userModel.createUser({
      fullName,
      email,
      phone,
      passwordHash,
      role,
      preferredLanguage: preferredLanguage === 'kn' ? 'kn' : 'en',
      departmentId,
    });

    const token = signToken(user);
    return res.status(201).json({ token, user });
  } catch (err) {
    return next(err);
  }
}

function formatUserResponse(userRecord) {
  return {
    ...userRecord,
    name: userRecord.full_name,
    departmentId: userRecord.department_id ? String(userRecord.department_id) : '',
    departmentName: userRecord.department_name || 'Municipal Administration',
    roleLabel:
      userRecord.role === 'admin'
        ? 'Portal Administrator'
        : userRecord.role === 'officer'
          ? 'Municipal Officer'
          : 'Citizen',
    designation:
      userRecord.role === 'officer' ? 'Field Officer' : 'Municipal User',
    badgeNumber: `CIV-${String(userRecord.id || '').slice(0, 6).toUpperCase()}`,
    jurisdiction: 'Municipal Corporation',
    isActive: userRecord.is_active !== false,
  };
}

async function login(req, res, next) {
  try {
    const identifier = req.body.identifier || req.body.email;
    const { password } = req.body;
    if (!identifier || !password) {
      return res.status(400).json({ error: 'Email/phone and password are required' });
    }

    const userRecord = await userModel.findByIdentifier(identifier);
    if (!userRecord || !userRecord.is_active) {
      return res.status(401).json({ error: 'Invalid email/phone or password' });
    }

    const valid = await bcrypt.compare(password, userRecord.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const { password_hash: _removed, ...rawUser } = userRecord;
    const user = formatUserResponse(rawUser);
    const token = signToken(rawUser);
    return res.json({ token, user });
  } catch (err) {
    return next(err);
  }
}

async function me(req, res, next) {
  try {
    const userRecord = await userModel.findById(req.user.id);
    if (!userRecord) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json({ user: formatUserResponse(userRecord) });
  } catch (err) {
    return next(err);
  }
}

async function getDepartments(_req, res, next) {
  try {
    const departments = await userModel.listDepartments();
    return res.json({ departments });
  } catch (err) {
    return next(err);
  }
}

async function getOfficers(req, res, next) {
  try {
    const departmentId = req.query.departmentId ? Number(req.query.departmentId) : null;
    const officers = await userModel.listOfficers(departmentId);
    return res.json({ officers });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  register,
  login,
  me,
  getDepartments,
  getOfficers,
};
