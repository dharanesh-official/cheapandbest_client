import express from 'express';
import { db } from '../config/db.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Get all slider slides
router.get('/', async (req, res) => {
  try {
    const slides = await db.all("SELECT * FROM slider_images ORDER BY display_order ASC, created_at DESC");
    res.json(slides);
  } catch (error) {
    console.error('Get slider images error:', error);
    res.status(500).json({ error: 'Failed to retrieve slider images.' });
  }
});

// Add a slider slide (Admin only)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  const { image_url, title, subtitle, display_order } = req.body;

  if (!image_url) {
    return res.status(400).json({ error: 'Image URL is required.' });
  }

  try {
    const order = display_order !== undefined ? Number(display_order) : 0;
    const result = await db.run(
      "INSERT INTO slider_images (image_url, title, subtitle, display_order) VALUES (?, ?, ?, ?)",
      [image_url.trim(), title || '', subtitle || '', order]
    );

    const newSlide = await db.get("SELECT * FROM slider_images WHERE id = ?", [result.id]);
    res.status(201).json(newSlide);
  } catch (error) {
    console.error('Create slider slide error:', error);
    res.status(500).json({ error: 'Failed to create slider slide.' });
  }
});

// Update a slider slide (Admin only)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { image_url, title, subtitle, display_order } = req.body;

  if (!image_url) {
    return res.status(400).json({ error: 'Image URL is required.' });
  }

  try {
    const slideExists = await db.get("SELECT * FROM slider_images WHERE id = ?", [id]);
    if (!slideExists) {
      return res.status(404).json({ error: 'Slide not found.' });
    }

    const order = display_order !== undefined ? Number(display_order) : 0;
    await db.run(
      "UPDATE slider_images SET image_url = ?, title = ?, subtitle = ?, display_order = ? WHERE id = ?",
      [image_url.trim(), title || '', subtitle || '', order, id]
    );

    const updatedSlide = await db.get("SELECT * FROM slider_images WHERE id = ?", [id]);
    res.json(updatedSlide);
  } catch (error) {
    console.error('Update slider slide error:', error);
    res.status(500).json({ error: 'Failed to update slider slide.' });
  }
});

// Reorder slider slides in bulk (Admin only)
router.post('/reorder', authenticateToken, requireAdmin, async (req, res) => {
  const { reorders } = req.body; // Expects array of { id: 1, display_order: 1 }

  if (!Array.isArray(reorders)) {
    return res.status(400).json({ error: 'Reorders must be an array of objects.' });
  }

  try {
    for (const item of reorders) {
      if (item.id !== undefined && item.display_order !== undefined) {
        await db.run("UPDATE slider_images SET display_order = ? WHERE id = ?", [Number(item.display_order), item.id]);
      }
    }
    const updatedSlides = await db.all("SELECT * FROM slider_images ORDER BY display_order ASC, created_at DESC");
    res.json(updatedSlides);
  } catch (error) {
    console.error('Reorder slider slides error:', error);
    res.status(500).json({ error: 'Failed to reorder slider slides.' });
  }
});

// Delete a slider slide (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    const slideExists = await db.get("SELECT * FROM slider_images WHERE id = ?", [id]);
    if (!slideExists) {
      return res.status(404).json({ error: 'Slide not found.' });
    }

    await db.run("DELETE FROM slider_images WHERE id = ?", [id]);
    res.json({ message: 'Slider slide successfully deleted.' });
  } catch (error) {
    console.error('Delete slider slide error:', error);
    res.status(500).json({ error: 'Failed to delete slider slide.' });
  }
});

export default router;
