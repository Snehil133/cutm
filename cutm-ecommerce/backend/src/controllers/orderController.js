import { pool, query } from '../db/pool.js';
import { v4 as uuid } from 'uuid';

export const placeOrder = async (req, res) => {
  const { address_id, payment_method = 'cash_on_delivery' } = req.body;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Fetch cart
    const { rows: items } = await client.query(
      `SELECT ci.quantity, p.id AS product_id, p.price, p.stock, p.name
       FROM cart_items ci JOIN products p ON p.id=ci.product_id
       WHERE ci.user_id=$1`,
      [req.user.id]
    );
    if (!items.length) throw new Error('Cart is empty');

    // Check stock
    for (const item of items) {
      if (item.stock < item.quantity)
        throw new Error(`Insufficient stock for ${item.name}`);
    }

    const subtotal = items.reduce((s, i) => s + Number(i.price) * i.quantity, 0);
    const shipping_fee = 50;
    const total = subtotal + shipping_fee;
    const order_id = uuid();

    await client.query(
      `INSERT INTO orders(id,user_id,address_id,subtotal,shipping_fee,total,payment_method)
       VALUES($1,$2,$3,$4,$5,$6,$7)`,
      [order_id, req.user.id, address_id, subtotal, shipping_fee, total, payment_method]
    );

    for (const item of items) {
      await client.query(
        `INSERT INTO order_items(id,order_id,product_id,quantity,unit_price)
         VALUES($1,$2,$3,$4,$5)`,
        [uuid(), order_id, item.product_id, item.quantity, item.price]
      );
      await client.query(
        'UPDATE products SET stock=stock-$1 WHERE id=$2',
        [item.quantity, item.product_id]
      );
    }

    await client.query(
      `INSERT INTO delivery_tracking(id,order_id,stage) VALUES($1,$2,'order_placed')`,
      [uuid(), order_id]
    );

    // Clear cart
    await client.query('DELETE FROM cart_items WHERE user_id=$1', [req.user.id]);

    // Notify
    await client.query(
      `INSERT INTO notifications(id,user_id,message) VALUES($1,$2,$3)`,
      [uuid(), req.user.id, `Order #${order_id.slice(0,8).toUpperCase()} placed successfully!`]
    );

    await client.query('COMMIT');

    const { rows } = await query(
      `SELECT o.*, a.name AS addr_name, a.street, a.city, a.pincode
       FROM orders o JOIN addresses a ON a.id=o.address_id WHERE o.id=$1`,
      [order_id]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
};

export const getOrders = async (req, res) => {
  const { rows } = await query(
    `SELECT o.*, a.name AS addr_name, a.street, a.city, a.pincode,
            dt.stage AS delivery_stage
     FROM orders o
     JOIN addresses a ON a.id=o.address_id
     LEFT JOIN delivery_tracking dt ON dt.order_id=o.id
     WHERE o.user_id=$1
     ORDER BY o.placed_at DESC`,
    [req.user.id]
  );
  res.json(rows);
};

export const getOrder = async (req, res) => {
  const { rows: [order] } = await query(
    `SELECT o.*, a.name AS addr_name, a.street, a.city, a.state, a.pincode,
            dt.stage AS delivery_stage, dt.updated_at AS stage_updated_at
     FROM orders o
     JOIN addresses a ON a.id=o.address_id
     LEFT JOIN delivery_tracking dt ON dt.order_id=o.id
     WHERE o.id=$1 AND o.user_id=$2`,
    [req.params.id, req.user.id]
  );
  if (!order) return res.status(404).json({ error: 'Order not found' });

  const { rows: items } = await query(
    `SELECT oi.*, p.name, p.image_url, u.name AS unit_name
     FROM order_items oi
     JOIN products p ON p.id=oi.product_id
     JOIN units u ON u.id=p.unit_id
     WHERE oi.order_id=$1`,
    [req.params.id]
  );
  res.json({ ...order, items });
};

export const cancelOrder = async (req, res) => {
  const { rows: [order] } = await query(
    `SELECT status FROM orders WHERE id=$1 AND user_id=$2`,
    [req.params.id, req.user.id]
  );
  if (!order) return res.status(404).json({ error: 'Order not found' });
  if (order.status === 'delivered') return res.status(400).json({ error: 'Cannot cancel delivered order' });

  await query(
    `UPDATE orders SET status='cancelled', updated_at=NOW() WHERE id=$1`,
    [req.params.id]
  );
  res.json({ cancelled: true });
};

// Admin: update delivery stage
export const updateDeliveryStage = async (req, res) => {
  const { stage } = req.body;
  const { rows } = await query(
    `UPDATE delivery_tracking SET stage=$1, updated_at=NOW()
     WHERE order_id=$2 RETURNING *`,
    [stage, req.params.id]
  );
  // Sync order status
  const statusMap = {
    order_placed: 'placed', order_processed: 'processed',
    out_for_delivery: 'out_for_delivery', delivered: 'delivered'
  };
  await query(
    `UPDATE orders SET status=$1, updated_at=NOW() WHERE id=$2`,
    [statusMap[stage], req.params.id]
  );
  res.json(rows[0]);
};

// Admin: all orders
export const adminListOrders = async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const params = [];
  const cond = status ? (params.push(status), `WHERE o.status=$1`) : '';
  params.push(limit, (page - 1) * limit);
  const { rows } = await query(
    `SELECT o.id, o.total, o.status, o.placed_at,
            u.name AS customer_name, dt.stage
     FROM orders o
     JOIN users u ON u.id=o.user_id
     LEFT JOIN delivery_tracking dt ON dt.order_id=o.id
     ${cond}
     ORDER BY o.placed_at DESC
     LIMIT $${params.length-1} OFFSET $${params.length}`,
    params
  );
  res.json(rows);
};
