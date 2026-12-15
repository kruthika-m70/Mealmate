/**
 * MealMate Database Configuration
 * Configures and exports a MySQL connection pool using mysql2/promise.
 */
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'mealmate',
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
});

/**
 * Helper to test the database connection during server bootstrap
 */
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log(`[Database] Successfully connected to MySQL database: ${process.env.DB_NAME || 'mealmate'}`);
    connection.release();
    return true;
  } catch (error) {
    console.error('[Database Error] Failed to connect to MySQL database:');
    console.error(`- Error Code: ${error.code}`);
    console.error(`- Error Message: ${error.message}`);
    console.error('\n--> Tip: Ensure MySQL Server is running and you have run backend/database/schema.sql.');
    console.error('--> Verify DB credentials (DB_USER, DB_PASSWORD, DB_NAME) in backend/.env file.\n');
    return false;
  }
};

module.exports = {
  pool,
  testConnection,
};
