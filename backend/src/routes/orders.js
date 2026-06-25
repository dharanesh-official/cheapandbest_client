import express from 'express';
import { db } from '../config/db.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Create a new order (Checkout)
router.post('/', authenticateToken, async (req, res) => {
  const { shipping_address, cart } = req.body;

  if (!shipping_address || !Array.isArray(cart) || cart.length === 0) {
    return res.status(400).json({ error: 'Shipping address and cart items are required.' });
  }

  try {
    // 1. Validate all products and calculate total
    let total = 0;
    const validatedItems = [];

    for (const item of cart) {
      const product = await db.get("SELECT * FROM products WHERE id = ?", [item.id]);
      if (!product) {
        return res.status(400).json({ error: `Product with ID ${item.id} not found.` });
      }

      if (product.inventory < item.quantity) {
        return res.status(400).json({
          error: `Insufficient inventory for ${product.name}. Available: ${product.inventory}, Requested: ${item.quantity}`
        });
      }

      const itemTotal = product.price * item.quantity;
      total += itemTotal;

      validatedItems.push({
        product,
        quantity: item.quantity,
        price: product.price
      });
    }

    // 2. Insert order record
    const orderResult = await db.run(
      "INSERT INTO orders (user_id, total, status, shipping_address) VALUES (?, ?, 'Pending', ?)",
      [req.user.id, total, shipping_address.trim()]
    );
    const orderId = orderResult.id;

    // 3. Process items, update inventory
    for (const item of validatedItems) {
      // Create order item
      await db.run(
        "INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)",
        [orderId, item.product.id, item.quantity, item.price]
      );

      // Decrement inventory
      const newInventory = item.product.inventory - item.quantity;
      await db.run("UPDATE products SET inventory = ? WHERE id = ?", [newInventory, item.product.id]);
    }

    res.status(201).json({
      message: 'Order placed successfully.',
      orderId,
      total
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Failed to place order.' });
  }
});

// Get user order history
router.get('/history', authenticateToken, async (req, res) => {
  try {
    // Fetch orders for this user
    const orders = await db.all(
      "SELECT id, total, status, shipping_address, created_at FROM orders WHERE user_id = ? ORDER BY created_at DESC",
      [req.user.id]
    );

    // Fetch items for each order
    for (const order of orders) {
      order.items = await db.all(`
        SELECT oi.id, oi.product_id, oi.quantity, oi.price, p.name as product_name, p.image_url
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = ?
      `, [order.id]);
    }

    res.json(orders);
  } catch (error) {
    console.error('Get order history error:', error);
    res.status(500).json({ error: 'Failed to retrieve order history.' });
  }
});

// Admin: Get all orders
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const orders = await db.all(`
      SELECT o.id, o.total, o.status, o.shipping_address, o.created_at, u.name as customer_name, u.email as customer_email
      FROM orders o
      JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
    `);

    for (const order of orders) {
      order.items = await db.all(`
        SELECT oi.id, oi.product_id, oi.quantity, oi.price, p.name as product_name, p.image_url
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = ?
      `, [order.id]);
    }

    res.json(orders);
  } catch (error) {
    console.error('Admin get orders error:', error);
    res.status(500).json({ error: 'Failed to retrieve orders.' });
  }
});

// Get single order details
router.get('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const order = await db.get(`
      SELECT o.id, o.total, o.status, o.shipping_address, o.created_at, o.user_id, u.name as customer_name, u.email as customer_email
      FROM orders o
      JOIN users u ON o.user_id = u.id
      WHERE o.id = ?
    `, [id]);

    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    // Check permissions: either admin or the owner
    if (req.user.role !== 'admin' && req.user.id !== order.user_id) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    order.items = await db.all(`
      SELECT oi.id, oi.product_id, oi.quantity, oi.price, p.name as product_name, p.image_url
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `, [id]);

    res.json(order);
  } catch (error) {
    console.error('Get order details error:', error);
    res.status(500).json({ error: 'Failed to retrieve order details.' });
  }
});

// Admin: Update order status
router.put('/:id/status', authenticateToken, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses = ['Pending', 'Processing', 'Completed', 'Cancelled'];
  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
  }

  try {
    const orderExists = await db.get("SELECT * FROM orders WHERE id = ?", [id]);
    if (!orderExists) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    // If order is cancelled, we should return inventory to products
    if (status === 'Cancelled' && orderExists.status !== 'Cancelled') {
      const items = await db.all("SELECT product_id, quantity FROM order_items WHERE order_id = ?", [id]);
      for (const item of items) {
        await db.run(
          "UPDATE products SET inventory = inventory + ? WHERE id = ?",
          [item.quantity, item.product_id]
        );
      }
    }
    // If order was cancelled, but admin is moving it back, we should check and deduct inventory
    else if (orderExists.status === 'Cancelled' && status !== 'Cancelled') {
      const items = await db.all("SELECT product_id, quantity FROM order_items WHERE order_id = ?", [id]);
      for (const item of items) {
        const product = await db.get("SELECT name, inventory FROM products WHERE id = ?", [item.product_id]);
        if (product.inventory < item.quantity) {
          return res.status(400).json({
            error: `Failed to restore order. Product '${product.name}' has insufficient inventory (${product.inventory} available, needs ${item.quantity}).`
          });
        }
        await db.run(
          "UPDATE products SET inventory = inventory - ? WHERE id = ?",
          [item.quantity, item.product_id]
        );
      }
    }

    await db.run("UPDATE orders SET status = ? WHERE id = ?", [status, id]);
    res.json({ message: 'Order status updated successfully.', status });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ error: 'Failed to update order status.' });
  }
});

export default router;
