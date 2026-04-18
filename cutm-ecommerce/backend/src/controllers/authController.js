import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuid } from 'uuid';
import { query } from '../db/pool.js';

const sign = (user) =>
  jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'cutm-secret',
    { expiresIn: '7d' }
  );

export const register = async (req, res) => {
  const { name, email, phone, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'name, email and password are required' });
  }
  try {
    const exists = await query('SELECT id FROM users WHERE email=$1', [email]);
    if (exists.rowCount) return res.status(409).json({ error: 'Email already registered' });

    const hash = await bcrypt.hash(password, 12);
    const { rows } = await query(
      `INSERT INTO users(id,name,email,phone,password_hash)
       VALUES($1,$2,$3,$4,$5) RETURNING id,name,email,role`,
      [uuid(), name, email, phone || null, hash]
    );
    res.status(201).json({ user: rows[0], token: sign(rows[0]) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const { rows } = await query(
      'SELECT id,name,email,role,password_hash FROM users WHERE email=$1',
      [email]
    );
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const { password_hash: _, ...safe } = user;
    res.json({ user: safe, token: sign(safe) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const me = async (req, res) => {
  const { rows } = await query(
    'SELECT id,name,email,phone,role,avatar_url,created_at FROM users WHERE id=$1',
    [req.user.id]
  );
  res.json(rows[0] ?? null);
};
