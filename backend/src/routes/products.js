import express from 'express';
import { db } from '../config/db.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Get all products
router.get('/', async (req, res) => {
  const { category } = req.query;
  try {
    let products;
    if (category && category !== 'All') {
      products = await db.all("SELECT * FROM products WHERE category = ? ORDER BY created_at DESC", [category]);
    } else {
      products = await db.all("SELECT * FROM products ORDER BY created_at DESC");
    }
    res.json(products);
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ error: 'Failed to retrieve products.' });
  }
});

// Get single product
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const product = await db.get("SELECT * FROM products WHERE id = ?", [id]);
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    res.json(product);
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ error: 'Failed to retrieve product details.' });
  }
});

// Create product (Admin only)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  const { name, description, price, image_url, inventory, category } = req.body;

  if (!name || price === undefined || inventory === undefined) {
    return res.status(400).json({ error: 'Name, price, and inventory level are required.' });
  }

  try {
    const result = await db.run(
      "INSERT INTO products (name, description, price, image_url, inventory, category) VALUES (?, ?, ?, ?, ?, ?)",
      [name.trim(), description || '', Number(price), image_url || '', Number(inventory), category || 'Haircare']
    );

    const newProduct = await db.get("SELECT * FROM products WHERE id = ?", [result.id]);
    res.status(201).json(newProduct);
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ error: 'Failed to create product.' });
  }
});

// Update product (Admin only)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { name, description, price, image_url, inventory, category } = req.body;

  if (!name || price === undefined || inventory === undefined) {
    return res.status(400).json({ error: 'Name, price, and inventory level are required.' });
  }

  try {
    const productExists = await db.get("SELECT * FROM products WHERE id = ?", [id]);
    if (!productExists) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    await db.run(
      "UPDATE products SET name = ?, description = ?, price = ?, image_url = ?, inventory = ?, category = ? WHERE id = ?",
      [name.trim(), description || '', Number(price), image_url || '', Number(inventory), category || 'Haircare', id]
    );

    const updatedProduct = await db.get("SELECT * FROM products WHERE id = ?", [id]);
    res.json(updatedProduct);
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ error: 'Failed to update product.' });
  }
});

// Delete product (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    const productExists = await db.get("SELECT * FROM products WHERE id = ?", [id]);
    if (!productExists) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    await db.run("DELETE FROM products WHERE id = ?", [id]);
    res.json({ message: 'Product successfully deleted.' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ error: 'Failed to delete product.' });
  }
});

export default router;
