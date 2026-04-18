import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const { Pool } = pg;

export const pool = new Pool({
  host:     process.env.DB_HOST || 'localhost',
  port:     process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'cutm_ecommerce',
  user:     process.env.DB_USER || 'postgres',
  password: process.env.DB_PASS || '',
  max: 20,
  idleTimeoutMillis: 30000,
});

pool.on('error', (err) => {
  console.error('Unexpected DB error', err);
});

export const query = (text, params) => pool.query(text, params);
