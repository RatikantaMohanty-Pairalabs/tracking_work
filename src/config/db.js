
import { Pool } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

// DEBUG: Print DB_PASSWORD type and value
console.log('DB_PASSWORD type:', typeof process.env.DB_PASSWORD, 'value:', process.env.DB_PASSWORD);

const dbUser = process.env.DB_USER;
const dbPassword = process.env.DB_PASSWORD;
const dbName = process.env.DB_NAME;
const dbHost = process.env.DB_HOST || 'localhost';
const dbPort = process.env.DB_PORT || 5432;

export const pool = new Pool({
  user: dbUser,
  host: dbHost,
  database: dbName,
  password: dbPassword,
  port: dbPort,
});

export const connectDB = async () => {
  try {
    await pool.connect();
    console.log('PostgreSQL pool connected');
  } catch (error) {
    console.error('PostgreSQL pool connection error:', error);
    process.exit(1);
  }
};
