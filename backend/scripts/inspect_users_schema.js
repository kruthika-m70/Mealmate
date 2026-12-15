const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { pool } = require('../config/db');

async function inspectUsers() {
  const [cols] = await pool.query('SHOW FULL COLUMNS FROM users');
  console.log(cols.map(c => ({
    field: c.Field,
    type: c.Type,
    null: c.Null,
    key: c.Key,
    default: c.Default,
    extra: c.Extra
  })));
  await pool.end();
}
inspectUsers();
