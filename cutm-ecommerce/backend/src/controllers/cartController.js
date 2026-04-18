import { query } from '../db/pool.js';
import { v4 as uuid } from 'uuid';

export const getCart = async (req, res) => {
  const { rows } = await query(
    `SELECT ci.id, ci.quantity, ci.added_at,
            p.id AS product_id, p.name, p.price, p.image_url, p.stock,
            u.name AS unit_name
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     JOIN units u    ON u.id = p.unit_id
     WHERE ci.user_id = $1
     ORDER BY ci.added_at DESC`,
    [req.user.id]
  );

  const subtotal = rows.reduce((s, r) => s + Number(r.price) * r.quantity, 0);
  const shipping_fee = 50;
  res.json({ items: rows, subtotal, shipping_fee, total: subtotal + shipping_fee });
};

export const addToCart = async (req, res) => {
  const { product_id, quantity = 1 } = req.body;
  const { rows } = await query(
    `INSERT INTO cart_items(id,user_id,product_id,quantity)
     VALUES($1,$2,$3,$4)
     ON CONFLICT(user_id,product_id)
       DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity
     RETURNING *`,
    [uuid(), req.user.id, product_id, quantity]
  );
  res.status(201).json(rows[0]);
};

export const updateCartItem = async (req, res) => {
  const { quantity } = req.body;
  if (quantity < 1) {
    await query('DELETE FROM cart_items WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
    return res.json({ deleted: true });
  }
  const { rows } = await query(
    'UPDATE cart_items SET quantity=$1 WHERE id=$2 AND user_id=$3 RETURNING *',
    [quantity, req.params.id, req.user.id]
  );
  res.json(rows[0]);
};

export const removeFromCart = async (req, res) => {
  await query('DELETE FROM cart_items WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
  res.json({ deleted: true });
};

export const clearCart = async (req, res) => {
  await query('DELETE FROM cart_items WHERE user_id=$1', [req.user.id]);
  res.json({ cleared: true });
};
