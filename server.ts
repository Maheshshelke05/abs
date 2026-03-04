import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("shawarma.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS menu_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    category TEXT NOT NULL,
    image_url TEXT,
    is_veg INTEGER DEFAULT 0,
    is_available INTEGER DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    address TEXT NOT NULL,
    total_amount REAL NOT NULL,
    status TEXT DEFAULT 'Pending',
    payment_method TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER,
    menu_item_id INTEGER,
    quantity INTEGER,
    price REAL,
    FOREIGN KEY(order_id) REFERENCES orders(id)
  );
`);

// Seed initial data if empty
const itemCount = db.prepare("SELECT count(*) as count FROM menu_items").get() as { count: number };
if (itemCount.count === 0) {
  const insert = db.prepare("INSERT INTO menu_items (name, description, price, category, image_url, is_veg) VALUES (?, ?, ?, ?, ?, ?)");
  insert.run("Classic Chicken Shawarma", "Juicy chicken with garlic sauce and pickles", 120, "Shawarma", "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=800&q=80", 0);
  insert.run("Peri Peri Chicken Shawarma", "Spicy peri peri chicken with special dip", 140, "Shawarma", "https://images.unsplash.com/photo-1561651823-34feb02250e4?auto=format&fit=crop&w=800&q=80", 0);
  insert.run("Veg Paneer Shawarma", "Grilled paneer with fresh veggies", 110, "Shawarma", "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80", 1);
  insert.run("Chicken Steamed Momos", "Classic steamed momos with spicy chutney", 90, "Momos", "https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?auto=format&fit=crop&w=800&q=80", 0);
  insert.run("Cheese Omelette", "Fluffy omelette with loaded cheese", 80, "Special Omelette", "https://images.unsplash.com/photo-1510693206972-df098062cb71?auto=format&fit=crop&w=800&q=80", 0);
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Routes
  app.get("/api/menu", (req, res) => {
    const items = db.prepare("SELECT * FROM menu_items WHERE is_available = 1").all();
    res.json(items);
  });

  app.post("/api/orders", (req, res) => {
    const { customer_name, customer_phone, address, total_amount, payment_method, items } = req.body;
    
    const transaction = db.transaction(() => {
      const info = db.prepare("INSERT INTO orders (customer_name, customer_phone, address, total_amount, payment_method) VALUES (?, ?, ?, ?, ?)")
        .run(customer_name, customer_phone, address, total_amount, payment_method);
      
      const orderId = info.lastInsertRowid;
      const insertItem = db.prepare("INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES (?, ?, ?, ?)");
      
      for (const item of items) {
        insertItem.run(orderId, item.id, item.quantity, item.price);
      }
      
      return orderId;
    });

    try {
      const orderId = transaction();
      res.json({ success: true, orderId });
    } catch (error) {
      res.status(500).json({ error: "Failed to create order" });
    }
  });

  app.get("/api/orders", (req, res) => {
    const orders = db.prepare("SELECT * FROM orders ORDER BY created_at DESC").all();
    res.json(orders);
  });

  app.patch("/api/orders/:id/status", (req, res) => {
    const { status } = req.body;
    db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, req.params.id);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve(__dirname, "dist", "index.html"));
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
