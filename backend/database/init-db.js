/**
 * Database Initialization Script
 * Connects to MySQL using credentials from .env, creates the 'mealmate' database,
 * and sets up the 'users' table.
 *
 * Usage:
 *   cd backend
 *   node database/init-db.js
 */
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '../.env') });

const initDatabase = async () => {
  console.log('==================================================');
  console.log(' MealMate Database Initializer');
  console.log('==================================================');
  console.log(`Connecting to MySQL host: ${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 3306}`);
  console.log(`User: ${process.env.DB_USER || 'root'}`);

  let rootConnection;
  try {
    // 1. Connect without specifying database to create database if not exists
    rootConnection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      port: parseInt(process.env.DB_PORT, 10) || 3306,
      multipleStatements: true,
    });

    console.log('Connected to MySQL server.');

    // 2. Read schema.sql
    const schemaPath = path.join(__dirname, 'schema.sql');
    const sql = fs.readFileSync(schemaPath, 'utf8');

    console.log('Executing schema.sql...');
    await rootConnection.query(sql);

    console.log('Database "mealmate" and table "users" successfully verified/created!');
    console.log('==================================================');
  } catch (error) {
    console.error('\nDatabase initialization failed:');
    console.error(`- Error Code: ${error.code}`);
    console.error(`- Message: ${error.message}`);
    console.error('\nAction Required:');
    console.error('1. Ensure MySQL Server is running.');
    console.error('2. Update DB_PASSWORD in backend/.env with your MySQL root password.');
    console.error('3. Run "npm run init-db" inside backend/ folder.\n');
  } finally {
    if (rootConnection) {
      await rootConnection.end();
    }
  }
};

initDatabase();
