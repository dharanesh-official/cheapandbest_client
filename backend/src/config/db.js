import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, '../../data');

// Ensure database directory exists
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'salon.db');
const sqliteDb = new sqlite3.Database(dbPath);

// Wrap SQLite in promises for cleaner async/await usage
export const db = {
  run(sql, params = []) {
    return new Promise((resolve, reject) => {
      sqliteDb.run(sql, params, function (err) {
        if (err) reject(err);
        else resolve({ id: this.lastID, changes: this.changes });
      });
    });
  },
  get(sql, params = []) {
    return new Promise((resolve, reject) => {
      sqliteDb.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  },
  all(sql, params = []) {
    return new Promise((resolve, reject) => {
      sqliteDb.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  },
  exec(sql) {
    return new Promise((resolve, reject) => {
      sqliteDb.exec(sql, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }
};

export async function initDatabase() {
  // Create tables
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      image_url TEXT,
      inventory INTEGER NOT NULL DEFAULT 0,
      category TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      total REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending',
      shipping_address TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      FOREIGN KEY(order_id) REFERENCES orders(id),
      FOREIGN KEY(product_id) REFERENCES products(id)
    );

    CREATE TABLE IF NOT EXISTS slider_images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      image_url TEXT NOT NULL,
      title TEXT,
      subtitle TEXT,
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS content_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  // Seed default admin if none exists
  const adminExists = await db.get("SELECT * FROM users WHERE email = 'admin@salon.com'");
  if (!adminExists) {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await db.run(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      ['Salon Admin', 'admin@salon.com', hashedPassword, 'admin']
    );
    console.log('Default admin seeded successfully: admin@salon.com / admin123');
  }

  // Seed slider images if empty
  const sliderCount = await db.get("SELECT COUNT(*) as count FROM slider_images");
  if (sliderCount.count === 0) {
    const defaultSlides = [
      {
        image_url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1600&q=80',
        title: 'THE ART OF HAIR',
        subtitle: 'Crafting styles that reflect your unique personality and elegance',
        display_order: 1
      },
      {
        image_url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1600&q=80',
        title: 'REJUVENATE YOUR SKIN',
        subtitle: 'Indulge in our luxurious facial treatments and organic skincare',
        display_order: 2
      },
      {
        image_url: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1600&q=80',
        title: 'PREMIUM SPA RETREAT',
        subtitle: 'Relax and unwind with our expert massage and wellness therapies',
        display_order: 3
      }
    ];

    for (const slide of defaultSlides) {
      await db.run(
        "INSERT INTO slider_images (image_url, title, subtitle, display_order) VALUES (?, ?, ?, ?)",
        [slide.image_url, slide.title, slide.subtitle, slide.display_order]
      );
    }
    console.log('Slider images seeded successfully.');
  }

  // Seed default products if empty
  const productCount = await db.get("SELECT COUNT(*) as count FROM products");
  if (productCount.count === 0) {
    const defaultProducts = [
      {
        name: 'Kerastase Elixir Ultime L\'Huile Original',
        description: 'A multi-use hair oil beautifier that provides deep nutrition, heat protection, and long-lasting shine to dull hair.',
        price: 58.00,
        image_url: 'https://images.unsplash.com/photo-1608248597481-496100c80836?auto=format&fit=crop&w=600&q=80',
        inventory: 15,
        category: 'Haircare'
      },
      {
        name: 'Oribe Gold Lust Repair & Restore Shampoo',
        description: 'Rejuvenate hair to its healthiest prime with this mild cleanser that combines healing oils and extracts.',
        price: 49.00,
        image_url: 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?auto=format&fit=crop&w=600&q=80',
        inventory: 20,
        category: 'Haircare'
      },
      {
        name: 'Dermalogica Daily Microfoliant',
        description: 'Gentle, oat-based powder exfoliant that visibly brightens, smoothes skin texture, and clears clogged pores.',
        price: 65.00,
        image_url: 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=600&q=80',
        inventory: 12,
        category: 'Skincare'
      },
      {
        name: 'Aesop Resurrection Aromatique Hand Balm',
        description: 'A rich, readily absorbed moisturizing balm containing fragrant botanicals to soften hands and cuticles.',
        price: 33.00,
        image_url: 'https://images.unsplash.com/photo-1626015276510-7929497e68d3?auto=format&fit=crop&w=600&q=80',
        inventory: 25,
        category: 'Bodycare'
      }
    ];

    for (const prod of defaultProducts) {
      await db.run(
        "INSERT INTO products (name, description, price, image_url, inventory, category) VALUES (?, ?, ?, ?, ?, ?)",
        [prod.name, prod.description, prod.price, prod.image_url, prod.inventory, prod.category]
      );
    }
    console.log('Products seeded successfully.');
  }

  // Seed content settings if empty
  const contentCount = await db.get("SELECT COUNT(*) as count FROM content_settings");
  if (contentCount.count === 0) {
    const defaultContent = {
      home_hero_title: "EXPERIENCE LUXURY HAIR & BEAUTY",
      home_hero_subtitle: "Indulge in a premium styling experience tailored to you. Discover our world-class treatments and products.",
      about_title: "About Maison de Beauté",
      about_text: "Founded in 2020, Maison de Beauté has established itself as the leading destination for luxury hair and beauty treatments. Our team of international stylists and therapists are dedicated to delivering bespoke services in an atmosphere of refined elegance. We believe that beauty is an art, and our salon is your personal gallery. We use only the finest organic products and state-of-the-art styling techniques to ensure you look and feel your absolute best.",
      about_image_url: "https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=800&q=80",
      contact_address: "123 Elegance Boulevard, Suite 500, New York, NY 10001",
      contact_phone: "+1 (555) 123-4567",
      contact_email: "appointments@maisondebeaute.com",
      contact_hours: "Monday - Saturday: 9:00 AM - 8:00 PM | Sunday: 10:00 AM - 6:00 PM",
      services_list: JSON.stringify([
        { id: 1, name: "Signature Haircut & Style", category: "Hair", price: 85, duration: "60 mins", description: "Bespoke cut, scalp massage, and signature blowout." },
        { id: 2, name: "Balayage & Color Melting", category: "Color", price: 210, duration: "180 mins", description: "Custom hand-painted highlights for natural, sun-kissed hair." },
        { id: 3, name: "Keratin Smooth Treatment", category: "Hair", price: 250, duration: "120 mins", description: "Eliminates frizz and restores shine for up to 5 months." },
        { id: 4, name: "Caviar Hydra-Facial", category: "Beauty", price: 145, duration: "75 mins", description: "Intense hydration and cell regeneration using premium caviar extracts." },
        { id: 5, name: "Aromatherapy Massage", category: "Wellness", price: 120, duration: "60 mins", description: "Full body Swedish massage with pure essential oils to relieve tension." }
      ])
    };

    for (const [key, value] of Object.entries(defaultContent)) {
      await db.run(
        "INSERT INTO content_settings (key, value) VALUES (?, ?)",
        [key, value]
      );
    }
    console.log('Default content settings seeded.');
  }
}
