const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL;

const pool = connectionString
  ? new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
      max: 5,
      idleTimeoutMillis: 15000,
      connectionTimeoutMillis: 10000,
    })
  : null;

if (pool) {
  pool.on('error', (err) => {
    console.error('Unexpected Supabase PostgreSQL pool error:', err);
  });
}

function getPool() {
  if (!pool) {
    throw new Error(
      'DATABASE_URL is not set. Configure your Supabase PostgreSQL connection string in backend/.env'
    );
  }
  return pool;
}

async function query(text, params = []) {
  return getPool().query(text, params);
}

/**
 * Run a callback inside a Supabase PostgreSQL transaction.
 * @param {(client: import('pg').PoolClient) => Promise<T>} fn
 * @returns {Promise<T>}
 */
async function withTransaction(fn) {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = {
  get pool() {
    return getPool();
  },
  query,
  withTransaction,
};
