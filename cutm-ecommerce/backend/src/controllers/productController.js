import { query } from '../db/pool.js';
import { v4 as uuid } from 'uuid';

export const listProducts = async (req, res) => {
  const { unit_id, search, page = 1, limit = 12 } = req.query;
  const offset = (page - 1) * limit;
  const conditions = ['p.is_active = TRUE'];
  const params = [];

  if (unit_id) { params.push(unit_id); conditions.push(`p.unit_id = $${params.length}`); }
  if (search)  { params.push(`%${search}%`); conditions.push(`p.name ILIKE $${params.length}`); }

  const where = conditions.join(' AND ');
  params.push(limit, offset);

  const { rows } = await query(
    `SELECT p.*, u.name AS unit_name, u.slug AS unit_slug
     FROM products p
     JOIN units u ON u.id = p.unit_id
     WHERE ${where}
     ORDER BY p.created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
  res.json(rows);
};

export const getProduct = async (req, res) => {
  const { rows } = await query(
    `SELECT p.*, u.name AS unit_name, u.slug AS unit_slug
     FROM products p JOIN units u ON u.id = p.unit_id
     WHERE p.id=$1 AND p.is_active=TRUE`,
    [req.params.id]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Product not found' });
  res.json(rows[0]);
};

export const createProduct = async (req, res) => {
  const { unit_id, name, description, price, stock, image_url } = req.body;
  const { rows } = await query(
    `INSERT INTO products(id,unit_id,name,description,price,stock,image_url)
     VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [uuid(), unit_id, name, description, price, stock ?? 0, image_url]
  );
  res.status(201).json(rows[0]);
};

export const updateProduct = async (req, res) => {
  const fields = ['name','description','price','stock','image_url','is_active'];
  const updates = [], params = [];
  for (const f of fields) {
    if (req.body[f] !== undefined) {
      params.push(req.body[f]);
      updates.push(`${f}=$${params.length}`);
    }
  }
  if (!updates.length) return res.status(400).json({ error: 'Nothing to update' });
  params.push(new Date(), req.params.id);
  const { rows } = await query(
    `UPDATE products SET ${updates.join(',')}, updated_at=$${params.length-1}
     WHERE id=$${params.length} RETURNING *`,
    params
  );
  res.json(rows[0]);
};
