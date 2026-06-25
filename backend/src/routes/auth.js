import express from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../config/db.js';
import { authenticateToken, generateToken } from '../middleware/auth.js';

const router = express.Router();

// Register a new user
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'All fields (name, email, password) are required.' });
  }

  try {
    // Check if user already exists
    const existingUser = await db.get("SELECT * FROM users WHERE email = ?", [email.toLowerCase().trim()]);
    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists.' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Default to 'user' role
    const result = await db.run(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'user')",
      [name.trim(), email.toLowerCase().trim(), hashedPassword]
    );

    const user = {
      id: result.id,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      role: 'user'
    };

    const token = generateToken(user);
    res.status(210).json({ token, user });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Failed to register user.' });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    const user = await db.get("SELECT * FROM users WHERE email = ?", [email.toLowerCase().trim()]);
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    const userData = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    const token = generateToken(userData);
    res.json({ token, user: userData });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Failed to login.' });
  }
});

// Get profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await db.get("SELECT id, name, email, role, created_at FROM users WHERE id = ?", [req.user.id]);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }
    res.json(user);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to retrieve profile.' });
  }
});

// Update profile
router.put('/profile', authenticateToken, async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required.' });
  }

  try {
    // Check if email taken by someone else
    const emailOwner = await db.get("SELECT * FROM users WHERE email = ? AND id != ?", [email.toLowerCase().trim(), req.user.id]);
    if (emailOwner) {
      return res.status(400).json({ error: 'Email is already in use by another user.' });
    }

    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      await db.run(
        "UPDATE users SET name = ?, email = ?, password = ? WHERE id = ?",
        [name.trim(), email.toLowerCase().trim(), hashedPassword, req.user.id]
      );
    } else {
      await db.run(
        "UPDATE users SET name = ?, email = ? WHERE id = ?",
        [name.trim(), email.toLowerCase().trim(), req.user.id]
      );
    }

    const updatedUser = await db.get("SELECT id, name, email, role FROM users WHERE id = ?", [req.user.id]);
    const token = generateToken(updatedUser);

    res.json({ token, user: updatedUser });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile.' });
  }
});

export default router;
