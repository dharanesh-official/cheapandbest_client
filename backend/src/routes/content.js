import express from 'express';
import { db } from '../config/db.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Get all content settings mapped as a single key-value object
router.get('/', async (req, res) => {
  try {
    const rows = await db.all("SELECT * FROM content_settings");
    const settings = {};
    rows.forEach(row => {
      settings[row.key] = row.value;
    });
    res.json(settings);
  } catch (error) {
    console.error('Get content settings error:', error);
    res.status(500).json({ error: 'Failed to retrieve content settings.' });
  }
});

// Update content settings in bulk (Admin only)
router.put('/', authenticateToken, requireAdmin, async (req, res) => {
  const settings = req.body; // Expects a dictionary of { key: value }

  if (typeof settings !== 'object' || settings === null) {
    return res.status(400).json({ error: 'Settings updates must be a non-null object.' });
  }

  try {
    // Run all updates in sequence
    for (const [key, value] of Object.entries(settings)) {
      if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
        const stringValue = typeof value === 'string' ? value : String(value);
        await db.run(
          "INSERT INTO content_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
          [key, stringValue]
        );
      }
    }

    // Return the updated settings
    const rows = await db.all("SELECT * FROM content_settings");
    const updatedSettings = {};
    rows.forEach(row => {
      updatedSettings[row.key] = row.value;
    });

    res.json(updatedSettings);
  } catch (error) {
    console.error('Update content settings error:', error);
    res.status(500).json({ error: 'Failed to update content settings.' });
  }
});

export default router;
