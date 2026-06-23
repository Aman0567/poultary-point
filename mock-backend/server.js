import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, 'db.json');

const app = express();
const PORT = process.env.PORT || 8080;
const JWT_SECRET = process.env.JWT_SECRET || 'thissupersecuresecretkeyforpoultarypointecommerceplatformwhichshouldbeatleast512bitslong';

app.use(cors());
app.use(express.json());

// In-Memory Database State
let users = [
  {
    id: 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d',
    email: 'admin@poultarypoint.com',
    passwordHash: bcrypt.hashSync('admin123', 10),
    firstName: 'Poultary',
    lastName: 'Admin',
    role: 'ADMIN'
  },
  {
    id: 'b2c3d4e5-f6a7-8b9c-0d1e-2f3a4b5c6d7e',
    email: 'customer@poultarypoint.com',
    passwordHash: bcrypt.hashSync('user123', 10),
    firstName: 'Jane',
    lastName: 'Doe',
    role: 'CUSTOMER'
  }
];

let products = [
  {
    id: 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
    name: 'Premium Chicken Breast',
    description: 'Fresh, boneless, and skinless chicken breasts. High in protein and low in fat, perfect for healthy meals.',
    price: 350.00,
    stockQuantity: 150,
    imageUrl: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&q=80&w=400',
    category: 'Fresh Cuts',
    isAvailable: true
  },
  {
    id: 'd4e5f6a7-b8c9-0d1e-2f3a-4b5c6d7e8f9a',
    name: 'Organic Chicken Thighs',
    description: 'Juicy, bone-in chicken thighs with skin. Packed with flavor and perfect for roasting or grilling.',
    price: 280.00,
    stockQuantity: 120,
    imageUrl: 'https://images.unsplash.com/photo-1587593817642-59996151042a?auto=format&fit=crop&q=80&w=400',
    category: 'Fresh Cuts',
    isAvailable: true
  },
  {
    id: 'e5f6a7b8-c9d0-1e2f-3a4b-5c6d7e8f9a0b',
    name: 'Spicy Tandoori Wings',
    description: 'Wings marinated in a blend of yogurt and aromatic tandoori spices. Ready to grill or bake.',
    price: 320.00,
    stockQuantity: 8,
    imageUrl: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&q=80&w=400',
    category: 'Marinated',
    isAvailable: true
  },
  {
    id: 'f6a7b8c9-d0e1-2f3a-4b5c-6d7e8f9a0b1c',
    name: 'Garlic Herb Chicken Drumsticks',
    description: 'Tender chicken drumsticks infused with garlic, rosemary, and olive oil marinade.',
    price: 300.00,
    stockQuantity: 95,
    imageUrl: 'https://images.unsplash.com/photo-1598515214211-89d3e73ae83b?auto=format&fit=crop&q=80&w=400',
    category: 'Marinated',
    isAvailable: true
  },
  {
    id: 'a7b8c9d0-e1f2-3a4b-5c6d-7e8f9a0b1c2d',
    name: 'Crispy Chicken Nuggets',
    description: 'Bite-sized chicken breast pieces coated in crispy golden breadcrumbs. Kids favorite!',
    price: 220.00,
    stockQuantity: 200,
    imageUrl: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&q=80&w=400',
    category: 'Ready to Cook',
    isAvailable: true
  },
  {
    id: 'b8c9d0e1-f2a3-4b5c-6d7e-8f9a0b1c2d3e',
    name: 'Gourmet Chicken Burgers',
    description: 'Juicy ground chicken patties seasoned with fresh herbs and spices. Pack of 4.',
    price: 180.00,
    stockQuantity: 60,
    imageUrl: 'https://images.unsplash.com/photo-1525059696034-4967a8e1dca2?auto=format&fit=crop&q=80&w=400',
    category: 'Ready to Cook',
    isAvailable: true
  }
];

let orders = [
  {
    id: 'order-1',
    status: 'PENDING',
    totalAmount: 980.00,
    shippingAddress: '123 Main St, New York',
    phoneNumber: '555-0199',
    createdAt: new Date().toISOString(),
    user: { id: users[1].id, email: users[1].email },
    orderItems: [
      { product: products[0], quantity: 2, priceAtOrder: 350.00 },
      { product: products[1], quantity: 1, priceAtOrder: 280.00 }
    ]
  }
];

let pgClient = null;

const loadDb = async () => {
  if (process.env.DATABASE_URL) {
    console.log("DATABASE_URL detected, using PostgreSQL persistence...");
    try {
      pgClient = new pg.Client({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false }
      });
      await pgClient.connect();
      console.log("Connected to PostgreSQL database!");

      // Ensure the store_state table exists
      await pgClient.query(`
        CREATE TABLE IF NOT EXISTS store_state (
          id INT PRIMARY KEY,
          data JSONB NOT NULL
        )
      `);

      // Load state from table
      const res = await pgClient.query('SELECT data FROM store_state WHERE id = 1');
      if (res.rows.length > 0) {
        const data = res.rows[0].data;
        if (data.users) users = data.users;
        if (data.products) products = data.products;
        if (data.orders) orders = data.orders;
        console.log("Loaded application state from PostgreSQL.");
      } else {
        console.log("No existing state found in PostgreSQL. Seeding database state...");
        await saveDb();
      }
    } catch (e) {
      console.error("Failed to connect to PostgreSQL or load state. Falling back to local state.", e);
    }
  } else {
    if (fs.existsSync(DB_FILE)) {
      try {
        const data = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
        if (data.users) users = data.users;
        if (data.products) products = data.products;
        if (data.orders) orders = data.orders;
        console.log("Loaded application state from local db.json.");
      } catch (e) {
        console.error("Failed to read db.json, using defaults", e);
      }
    } else {
      await saveDb();
    }
  }
};

const saveDb = async () => {
  const state = { users, products, orders };
  if (pgClient) {
    try {
      await pgClient.query(
        `INSERT INTO store_state (id, data) VALUES (1, $1) 
         ON CONFLICT (id) DO UPDATE SET data = $1`,
        [JSON.stringify(state)]
      );
      console.log("Saved application state to PostgreSQL.");
    } catch (e) {
      console.error("Failed to save state to PostgreSQL.", e);
    }
  } else {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf8');
      console.log("Saved application state to local db.json.");
    } catch (e) {
      console.error("Failed to write db.json", e);
    }
  }
};

// Helper: Authenticate JWT Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ message: 'Unauthorized access token missing' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: 'Forbidden: Invalid or expired token' });
    req.user = user;
    next();
  });
};

// Helper: Require Admin Role Middleware
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'ROLE_ADMIN') {
    return res.status(403).json({ message: 'Access Denied: Admin role required' });
  }
  next();
};

const apiRouter = express.Router();

// --- Auth Endpoints ---
apiRouter.post('/auth/register', (req, res) => {
  const { email, password, firstName, lastName, adminCode } = req.body;

  if (users.find(u => u.email === email)) {
    return res.status(400).json({ message: 'Error: Email is already in use!' });
  }

  const role = adminCode === 'admin_secret_code_123' ? 'ADMIN' : 'CUSTOMER';
  const newUser = {
    id: 'user-' + Math.random().toString(36).substr(2, 9),
    email,
    passwordHash: bcrypt.hashSync(password, 10),
    firstName,
    lastName,
    role
  };

  users.push(newUser);
  saveDb();
  res.json({ message: 'User registered successfully!' });
});

apiRouter.post('/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email);

  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(400).json({ message: 'Error: Invalid email or password' });
  }

  const roleName = 'ROLE_' + user.role;
  const token = jwt.sign(
    { id: user.id, email: user.email, role: roleName },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  res.json({
    token,
    type: 'Bearer',
    id: user.id,
    email: user.email,
    role: user.role
  });
});

// --- Public Product Endpoints ---
apiRouter.get('/products', (req, res) => {
  const { category, search } = req.query;
  let filtered = [...products];

  if (category) {
    filtered = filtered.filter(p => p.category.toLowerCase() === category.toLowerCase());
  }

  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
  }

  res.json(filtered);
});

apiRouter.get('/products/categories', (req, res) => {
  const categories = [...new Set(products.map(p => p.category))].filter(Boolean);
  res.json(categories);
});

apiRouter.get('/products/:id', (req, res) => {
  const product = products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

// --- Orders Endpoints ---
apiRouter.post('/orders', authenticateToken, (req, res) => {
  const { items, shippingAddress, phoneNumber } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ error: 'Cannot place an empty order' });
  }

  let totalAmount = 0;
  const orderItems = [];

  // Transaction validation
  for (const item of items) {
    const product = products.find(p => p.id === item.productId);
    if (!product) return res.status(400).json({ error: `Product not found: ${item.productId}` });
    if (product.stockQuantity < item.quantity) {
      return res.status(400).json({ error: `Insufficient stock for ${product.name}` });
    }
  }

  // Deduct stock and compile items
  for (const item of items) {
    const product = products.find(p => p.id === item.productId);
    product.stockQuantity -= item.quantity;
    totalAmount += product.price * item.quantity;
    orderItems.push({
      product,
      quantity: item.quantity,
      priceAtOrder: product.price
    });
  }

  const deliveryFee = totalAmount > 50 ? 0 : 5;
  const tax = totalAmount * 0.05;
  const finalTotal = totalAmount + deliveryFee + tax;

  const newOrder = {
    id: 'order-' + Math.random().toString(36).substr(2, 9),
    status: 'PENDING',
    totalAmount: finalTotal,
    shippingAddress,
    phoneNumber,
    createdAt: new Date().toISOString(),
    user: { id: req.user.id, email: req.user.email },
    orderItems
  };

  orders.push(newOrder);
  saveDb();
  res.json({ message: 'Order placed successfully', ...newOrder });
});

apiRouter.get('/orders/my-orders', authenticateToken, (req, res) => {
  const userOrders = orders.filter(o => o.user.id === req.user.id);
  res.json(userOrders);
});

apiRouter.get('/orders/:id', authenticateToken, (req, res) => {
  const order = orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });

  // Grant access if user is admin or the owner
  if (req.user.role === 'ROLE_ADMIN' || order.user.id === req.user.id) {
    return res.json(order);
  }
  res.status(403).json({ message: 'Access Denied: You do not own this order' });
});

// --- Admin Endpoints ---
apiRouter.get('/admin/dashboard/stats', authenticateToken, requireAdmin, (req, res) => {
  const totalSales = orders
    .filter(o => o.status !== 'CANCELLED')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const orderCount = orders.length;
  const pendingCount = orders.filter(o => o.status === 'PENDING').length;
  const activeCount = orders.filter(o => o.status === 'PREPARING' || o.status === 'READY').length;
  const lowStockCount = products.filter(p => p.stockQuantity <= 10).length;

  res.json({
    totalSales,
    orderCount,
    pendingCount,
    activeCount,
    lowStockCount
  });
});

apiRouter.get('/admin/orders', authenticateToken, requireAdmin, (req, res) => {
  res.json(orders);
});

apiRouter.put('/admin/orders/:id/status', authenticateToken, requireAdmin, (req, res) => {
  const order = orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });

  const { status } = req.body;
  
  // If cancelled, restore stock
  if (status === 'CANCELLED' && order.status !== 'CANCELLED') {
    for (const item of order.orderItems) {
      const product = products.find(p => p.id === item.product.id);
      if (product) product.stockQuantity += item.quantity;
    }
  }

  order.status = status;
  saveDb();
  res.json(order);
});

apiRouter.post('/admin/products', authenticateToken, requireAdmin, (req, res) => {
  const newProduct = {
    id: 'prod-' + Math.random().toString(36).substr(2, 9),
    ...req.body
  };
  products.push(newProduct);
  saveDb();
  res.json(newProduct);
});

apiRouter.put('/admin/products/:id', authenticateToken, requireAdmin, (req, res) => {
  const idx = products.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Product not found' });

  products[idx] = { id: req.params.id, ...req.body };
  saveDb();
  res.json(products[idx]);
});

apiRouter.delete('/admin/products/:id', authenticateToken, requireAdmin, (req, res) => {
  products = products.filter(p => p.id !== req.params.id);
  saveDb();
  res.json({ message: 'Product deleted successfully.' });
});

app.get('/', (req, res) => {
  res.json({ message: "Poultary Point API is running!" });
});

app.use('/api', apiRouter);

const startServer = async () => {
  await loadDb();
  app.listen(PORT, () => {
    console.log(`Mock Backend running on port ${PORT}`);
  });
};
startServer();
