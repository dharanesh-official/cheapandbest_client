import express from 'express';
import cors from 'cors';
import { initDatabase, db } from './config/db.js';
import { authenticateToken, requireAdmin } from './middleware/auth.js';

// Route imports
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import sliderRoutes from './routes/slider.js';
import contentRoutes from './routes/content.js';
import orderRoutes from './routes/orders.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend development server
app.use(cors({
  origin: '*', // In production, refine to match client domain
  credentials: true
}));

app.use(express.json());

// Initialize Database before mounting routes
try {
  await initDatabase();
  console.log('SQL Database initialized successfully.');
} catch (error) {
  console.error('Critical database initialization error:', error);
  process.exit(1);
}

// Register API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/slider', sliderRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/orders', orderRoutes);

// Admin Stats Route (Admin only)
app.get('/api/stats', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const totalSalesRow = await db.get("SELECT SUM(total) as total FROM orders WHERE status != 'Cancelled'");
    const totalOrdersRow = await db.get("SELECT COUNT(*) as count FROM orders");
    const totalUsersRow = await db.get("SELECT COUNT(*) as count FROM users WHERE role = 'user'");
    const totalProductsRow = await db.get("SELECT COUNT(*) as count FROM products");

    // Orders by status
    const statusCounts = await db.all("SELECT status, COUNT(*) as count, SUM(total) as revenue FROM orders GROUP BY status");

    // Low stock alert (inventory < 5)
    const lowStock = await db.all("SELECT id, name, inventory, category FROM products WHERE inventory < 5 ORDER BY inventory ASC");

    // Recent orders (last 5)
    const recentOrders = await db.all(`
      SELECT o.id, o.total, o.status, o.created_at, u.name as customer_name
      FROM orders o
      JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
      LIMIT 5
    `);

    res.json({
      totalSales: totalSalesRow.total || 0,
      totalOrders: totalOrdersRow.count || 0,
      totalUsers: totalUsersRow.count || 0,
      totalProducts: totalProductsRow.count || 0,
      statusCounts,
      lowStock,
      recentOrders
    });
  } catch (error) {
    console.error('Fetch admin stats error:', error);
    res.status(500).json({ error: 'Failed to retrieve administrative statistics.' });
  }
});

// Basic Health Check Route
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date() });
});

app.listen(PORT, () => {
  console.log(`Salon Server running on port ${PORT}`);
});
