import { Router } from 'express';
import * as auth    from '../controllers/authController.js';
import * as product from '../controllers/productController.js';
import * as cart    from '../controllers/cartController.js';
import * as order   from '../controllers/orderController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { query } from '../db/pool.js';

const r = Router();

// ── Auth ────────────────────────────────────────────────────────
r.post('/auth/register', auth.register);
r.post('/auth/login',    auth.login);
r.get ('/auth/me',       authenticate, auth.me);

// ── Units ───────────────────────────────────────────────────────
r.get('/units', async (_, res) => {
  const { rows } = await query('SELECT * FROM units WHERE is_active=TRUE ORDER BY name');
  res.json(rows);
});

// ── Products ────────────────────────────────────────────────────
r.get ('/products',          product.listProducts);
r.get ('/products/:id',      product.getProduct);
r.post('/products',          authenticate, requireAdmin, product.createProduct);
r.put ('/products/:id',      authenticate, requireAdmin, product.updateProduct);

// ── Cart ────────────────────────────────────────────────────────
r.get   ('/cart',       authenticate, cart.getCart);
r.post  ('/cart',       authenticate, cart.addToCart);
r.put   ('/cart/:id',   authenticate, cart.updateCartItem);
r.delete('/cart/:id',   authenticate, cart.removeFromCart);
r.delete('/cart',       authenticate, cart.clearCart);

// ── Orders ──────────────────────────────────────────────────────
r.post('/orders',                        authenticate, order.placeOrder);
r.get ('/orders',                        authenticate, order.getOrders);
r.get ('/orders/:id',                    authenticate, order.getOrder);
r.post('/orders/:id/cancel',             authenticate, order.cancelOrder);

// Admin
r.get ('/admin/orders',                  authenticate, requireAdmin, order.adminListOrders);
r.put ('/admin/orders/:id/delivery',     authenticate, requireAdmin, order.updateDeliveryStage);

// ── Notifications ───────────────────────────────────────────────
r.get('/notifications', authenticate, async (req, res) => {
  const { rows } = await query(
    'SELECT * FROM notifications WHERE user_id=$1 ORDER BY created_at DESC LIMIT 20',
    [req.user.id]
  );
  res.json(rows);
});
r.put('/notifications/:id/read', authenticate, async (req, res) => {
  await query('UPDATE notifications SET is_read=TRUE WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
  res.json({ ok: true });
});

// ── Addresses ───────────────────────────────────────────────────
r.get('/addresses', authenticate, async (req, res) => {
  const { rows } = await query('SELECT * FROM addresses WHERE user_id=$1', [req.user.id]);
  res.json(rows);
});
r.post('/addresses', authenticate, async (req, res) => {
  const { name, street, city, state, pincode, is_default } = req.body;
  const { v4: uuid } = await import('uuid');
  if (is_default) await query('UPDATE addresses SET is_default=FALSE WHERE user_id=$1', [req.user.id]);
  const { rows } = await query(
    `INSERT INTO addresses(id,user_id,name,street,city,state,pincode,is_default)
     VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
    [uuid(), req.user.id, name, street, city, state || 'Odisha', pincode, !!is_default]
  );
  res.status(201).json(rows[0]);
});

// ── Dashboard (Admin) ───────────────────────────────────────────
r.get('/admin/dashboard', authenticate, requireAdmin, async (_, res) => {
  const [{ rows: [stats] }, { rows: recent }] = await Promise.all([
    query(`SELECT
      (SELECT COUNT(*) FROM orders) AS total_orders,
      (SELECT SUM(total) FROM orders WHERE status != 'cancelled') AS revenue,
      (SELECT COUNT(*) FROM users WHERE role='customer') AS customers,
      (SELECT COUNT(*) FROM products WHERE is_active=TRUE) AS active_products`),
    query(`SELECT o.id, o.total, o.status, o.placed_at, u.name AS customer
           FROM orders o JOIN users u ON u.id=o.user_id
           ORDER BY o.placed_at DESC LIMIT 5`)
  ]);
  res.json({ stats, recent });
});

export default r;
