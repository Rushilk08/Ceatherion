const db = require('../config/db');

async function findByEmail(email) {
  const { rows } = await db.query(
    `SELECT u.*, d.code AS department_code, d.name AS department_name
     FROM users u
     LEFT JOIN departments d ON u.department_id = d.id
     WHERE LOWER(u.email) = LOWER($1)
     LIMIT 1`,
    [email]
  );
  return rows[0] || null;
}

async function findByIdentifier(identifier) {
  const clean = String(identifier || '').trim();
  const digits = clean.replace(/\D/g, '');
  const { rows } = await db.query(
    `SELECT u.*, d.code AS department_code, d.name AS department_name
     FROM users u
     LEFT JOIN departments d ON u.department_id = d.id
     WHERE LOWER(u.email) = LOWER($1)
        OR ($2 <> '' AND regexp_replace(COALESCE(u.phone, ''), '\\D', '', 'g') LIKE '%' || $2)
     LIMIT 1`,
    [clean, digits.length >= 10 ? digits.slice(-10) : '']
  );
  return rows[0] || null;
}

async function findById(id) {
  const { rows } = await db.query(
    `SELECT u.id, u.full_name, u.email, u.phone, u.role, u.preferred_language,
            u.department_id, d.code AS department_code, d.name AS department_name,
            u.is_active, u.created_at
     FROM users u
     LEFT JOIN departments d ON u.department_id = d.id
     WHERE u.id = $1
     LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

async function createUser({
  fullName,
  email,
  phone = null,
  passwordHash,
  role = 'citizen',
  preferredLanguage = 'en',
  departmentId = null,
}) {
  const { rows } = await db.query(
    `INSERT INTO users (full_name, email, phone, password_hash, role, preferred_language, department_id)
     VALUES ($1, LOWER($2), $3, $4, $5, $6, $7)
     RETURNING id, full_name, email, phone, role, preferred_language, department_id, is_active, created_at`,
    [fullName, email, phone, passwordHash, role, preferredLanguage, departmentId]
  );
  return rows[0];
}

async function listOfficers(departmentId = null) {
  const params = [];
  let where = "WHERE u.role IN ('officer', 'admin') AND u.is_active = TRUE";
  if (departmentId) {
    params.push(departmentId);
    where += ` AND u.department_id = $${params.length}`;
  }
  const { rows } = await db.query(
    `SELECT u.id, u.full_name, u.email, u.phone, u.role, u.department_id,
            d.code AS department_code, d.name AS department_name
     FROM users u
     LEFT JOIN departments d ON u.department_id = d.id
     ${where}
     ORDER BY u.full_name ASC`,
    params
  );
  return rows;
}

async function findDepartmentByCode(code) {
  const { rows } = await db.query(
    'SELECT id, code, name, description FROM departments WHERE code = $1 LIMIT 1',
    [code]
  );
  return rows[0] || null;
}

async function listDepartments() {
  const { rows } = await db.query(
    'SELECT id, code, name, description FROM departments ORDER BY id ASC'
  );
  return rows;
}

module.exports = {
  findByEmail,
  findByIdentifier,
  findById,
  createUser,
  listOfficers,
  findDepartmentByCode,
  listDepartments,
};
