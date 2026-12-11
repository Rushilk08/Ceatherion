require('dotenv').config();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

async function initDatabase() {
  const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  const seedSql = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8');

  const client = await pool.connect();
  try {
    console.log('Applying database schema...');
    await client.query(schemaSql);

    console.log('Seeding departments...');
    await client.query(seedSql);

    // Seed default demo accounts if they do not exist (for hackathon testing)
    const demoPasswordHash = await bcrypt.hash('CivicAI@2026', 10);
    const { rows: roadsDept } = await client.query(
      "SELECT id FROM departments WHERE code = 'ROADS' LIMIT 1"
    );
    const roadsDeptId = roadsDept[0]?.id || null;

    await client.query(
      `INSERT INTO users (full_name, email, phone, password_hash, role, department_id)
       VALUES
         ('CivicAI Admin', 'admin@civicai.local', '9000000001', $1, 'admin', NULL),
         ('Roads Officer', 'officer.roads@civicai.local', '9000000002', $1, 'officer', $2),
         ('Demo Citizen', 'citizen@civicai.local', '9000000003', $1, 'citizen', NULL)
       ON CONFLICT (email) DO NOTHING`,
      [demoPasswordHash, roadsDeptId]
    );

    console.log('Database initialized successfully.');
  } finally {
    client.release();
    await pool.end();
  }
}

initDatabase().catch((err) => {
  console.error('Database initialization failed:', err);
  process.exit(1);
});
