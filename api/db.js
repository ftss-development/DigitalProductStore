/**
 * db.js — SQLite database layer for DigitalProductStore API
 *
 * Uses better-sqlite3 (synchronous) which integrates cleanly with Express.
 * All mutating operations are wrapped in transactions for ACID guarantees.
 */

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, 'data');

// Ensure data directory exists
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const DB_PATH = path.join(dataDir, 'store.db');

// Open (or create) the database file
const db = new Database(DB_PATH);

// Enable WAL mode for better concurrent read performance
db.pragma('journal_mode = WAL');
// Enforce foreign key constraints
db.pragma('foreign_keys = ON');

// ---------------------------------------------------------------------------
// Schema Setup
// ---------------------------------------------------------------------------

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id           TEXT PRIMARY KEY,
    title        TEXT NOT NULL,
    description  TEXT NOT NULL,
    price        REAL NOT NULL,
    category     TEXT NOT NULL,
    imageUrl     TEXT NOT NULL,
    downloadUrl  TEXT NOT NULL,
    features     TEXT NOT NULL DEFAULT '[]',
    requiresKey  INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS orders (
    id            TEXT PRIMARY KEY,
    customerEmail TEXT NOT NULL,
    productId     TEXT NOT NULL,
    productTitle  TEXT NOT NULL,
    price         REAL NOT NULL,
    date          TEXT NOT NULL,
    licenseKey    TEXT
  );
`);

// ---------------------------------------------------------------------------
// Default seed data (inserted only when the products table is empty)
// ---------------------------------------------------------------------------

const defaultProducts = [
  {
    id: 'prod-1',
    title: 'Quantum UI Kit',
    description: 'A futuristic Figma-to-Angular design system with 200+ responsive dark-mode components, customized charts, and glassmorphism elements.',
    price: 49,
    category: 'design',
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=60',
    downloadUrl: '/downloads/quantum-ui-kit.zip',
    features: ['200+ Component Variants', 'Figma File Included', 'Tailwind CSS v4 & CSS variables support', 'Lifetime Free Updates'],
    requiresKey: false
  },
  {
    id: 'prod-2',
    title: 'SaaS Boilerplate Pro',
    description: 'Production-ready Angular app starter with OAuth integration, Stripe payment flows simulator, dynamic roles, and fully customizable dashboard.',
    price: 99,
    category: 'software',
    imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=60',
    downloadUrl: '/downloads/saas-boilerplate-pro.zip',
    features: ['Angular Signals State', 'JWT Auth simulator', 'Mock Database migrations', 'Docker & CI/CD configurations'],
    requiresKey: true
  },
  {
    id: 'prod-3',
    title: 'The Art of Clean Code',
    description: 'A masterclass e-book detailing practical architectural patterns, structural design principles, refactoring techniques, and testing methodologies.',
    price: 19,
    category: 'ebook',
    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=60',
    downloadUrl: '/downloads/art-of-clean-code.pdf',
    features: ['280 PDF pages', 'Epub & Kindle formats', '15+ Code Refactoring exercises', 'Community Discord access'],
    requiresKey: false
  },
  {
    id: 'prod-4',
    title: 'Synthwave Lo-fi Beats Bundle',
    description: 'Royalty-free premium audio pack featuring 10 synthwave lo-fi tracks, individual stems, MIDI files, and synthesizer presets.',
    price: 29,
    category: 'audio',
    imageUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=60',
    downloadUrl: '/downloads/synthwave-beats-pack.zip',
    features: ['10 High-quality WAV tracks', '100% Royalty-Free license', 'Stems & MIDI loops included', 'Bonus Serum synth presets'],
    requiresKey: false
  }
];

// ---------------------------------------------------------------------------
// Migration: if a legacy products.json exists, import it instead of defaults
// ---------------------------------------------------------------------------

const legacyProductsFile = path.join(dataDir, 'products.json');
const legacyOrdersFile   = path.join(dataDir, 'orders.json');

function seedDatabase() {
  const existingCount = db.prepare('SELECT COUNT(*) as cnt FROM products').get();

  if (existingCount.cnt === 0) {
    let productsToSeed = defaultProducts;

    // Prefer migrating existing JSON data if available
    if (fs.existsSync(legacyProductsFile)) {
      try {
        const legacyData = JSON.parse(fs.readFileSync(legacyProductsFile, 'utf8'));
        if (Array.isArray(legacyData) && legacyData.length > 0) {
          productsToSeed = legacyData;
          console.log(`[db] Migrating ${legacyData.length} products from legacy products.json`);
        }
      } catch (e) {
        console.warn('[db] Could not parse legacy products.json; using defaults.', e.message);
      }
    }

    const insertProduct = db.prepare(`
      INSERT INTO products (id, title, description, price, category, imageUrl, downloadUrl, features, requiresKey)
      VALUES (@id, @title, @description, @price, @category, @imageUrl, @downloadUrl, @features, @requiresKey)
    `);

    const seedProducts = db.transaction((products) => {
      for (const p of products) {
        insertProduct.run({
          ...p,
          features: JSON.stringify(p.features || []),
          requiresKey: p.requiresKey ? 1 : 0
        });
      }
    });

    seedProducts(productsToSeed);
    console.log(`[db] Seeded ${productsToSeed.length} products into SQLite.`);
  }

  // Migrate legacy orders if present
  const orderCount = db.prepare('SELECT COUNT(*) as cnt FROM orders').get();
  if (orderCount.cnt === 0 && fs.existsSync(legacyOrdersFile)) {
    try {
      const legacyOrders = JSON.parse(fs.readFileSync(legacyOrdersFile, 'utf8'));
      if (Array.isArray(legacyOrders) && legacyOrders.length > 0) {
        const insertOrder = db.prepare(`
          INSERT INTO orders (id, customerEmail, productId, productTitle, price, date, licenseKey)
          VALUES (@id, @customerEmail, @productId, @productTitle, @price, @date, @licenseKey)
        `);
        const seedOrders = db.transaction((orders) => {
          for (const o of orders) {
            insertOrder.run({
              id: o.id,
              customerEmail: o.customerEmail,
              productId: o.productId,
              productTitle: o.productTitle,
              price: o.price,
              date: o.date,
              licenseKey: o.licenseKey || null
            });
          }
        });
        seedOrders(legacyOrders);
        console.log(`[db] Migrated ${legacyOrders.length} orders from legacy orders.json`);
      }
    } catch (e) {
      console.warn('[db] Could not parse legacy orders.json; skipping.', e.message);
    }
  }
}

seedDatabase();

// ---------------------------------------------------------------------------
// Helper: map a DB row back to the API shape
// ---------------------------------------------------------------------------

function rowToProduct(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    price: row.price,
    category: row.category,
    imageUrl: row.imageUrl,
    downloadUrl: row.downloadUrl,
    features: JSON.parse(row.features || '[]'),
    requiresKey: row.requiresKey === 1
  };
}

// ---------------------------------------------------------------------------
// Prepared statements (created once, reused for performance)
// ---------------------------------------------------------------------------

const stmts = {
  getAllProducts: db.prepare('SELECT * FROM products'),
  getProductById: db.prepare('SELECT * FROM products WHERE id = ?'),

  insertProduct: db.prepare(`
    INSERT INTO products (id, title, description, price, category, imageUrl, downloadUrl, features, requiresKey)
    VALUES (@id, @title, @description, @price, @category, @imageUrl, @downloadUrl, @features, @requiresKey)
  `),

  updateProduct: db.prepare(`
    UPDATE products
    SET title = @title, description = @description, price = @price,
        category = @category, imageUrl = @imageUrl, downloadUrl = @downloadUrl,
        features = @features, requiresKey = @requiresKey
    WHERE id = @id
  `),

  deleteProduct: db.prepare('DELETE FROM products WHERE id = ?'),

  getAllOrders: db.prepare('SELECT * FROM orders ORDER BY date DESC'),

  insertOrder: db.prepare(`
    INSERT INTO orders (id, customerEmail, productId, productTitle, price, date, licenseKey)
    VALUES (@id, @customerEmail, @productId, @productTitle, @price, @date, @licenseKey)
  `)
};

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Returns all products as plain objects (features parsed from JSON string).
 */
function getAllProducts() {
  return stmts.getAllProducts.all().map(rowToProduct);
}

/**
 * Inserts a new product inside a transaction.
 * @param {object} product - Product object (without id; id assigned by caller)
 * @returns {object} The inserted product
 */
const insertProductTx = db.transaction((product) => {
  stmts.insertProduct.run({
    ...product,
    features: JSON.stringify(product.features || []),
    requiresKey: product.requiresKey ? 1 : 0
  });
  return rowToProduct(stmts.getProductById.get(product.id));
});

function insertProduct(product) {
  return insertProductTx(product);
}

/**
 * Updates an existing product inside a transaction.
 * @param {string} id - Product ID
 * @param {object} data - Updated product fields
 * @returns {object|null} The updated product, or null if not found
 */
const updateProductTx = db.transaction((id, data) => {
  const result = stmts.updateProduct.run({
    ...data,
    id,
    features: JSON.stringify(data.features || []),
    requiresKey: data.requiresKey ? 1 : 0
  });
  if (result.changes === 0) return null;
  return rowToProduct(stmts.getProductById.get(id));
});

function updateProduct(id, data) {
  return updateProductTx(id, data);
}

/**
 * Deletes a product by ID.
 * @param {string} id
 * @returns {boolean} true if a row was deleted
 */
function deleteProduct(id) {
  const result = stmts.deleteProduct.run(id);
  return result.changes > 0;
}

/**
 * Returns all orders as plain objects.
 */
function getAllOrders() {
  return stmts.getAllOrders.all();
}

/**
 * Inserts multiple orders atomically in a single transaction.
 * If any insert fails, the entire batch is rolled back.
 * @param {object[]} orders - Array of order objects
 * @returns {object[]} The same orders array (for response)
 */
const insertOrdersTx = db.transaction((orders) => {
  for (const order of orders) {
    stmts.insertOrder.run({
      id: order.id,
      customerEmail: order.customerEmail,
      productId: order.productId,
      productTitle: order.productTitle,
      price: order.price,
      date: order.date,
      licenseKey: order.licenseKey || null
    });
  }
  return orders;
});

function insertOrders(orders) {
  return insertOrdersTx(orders);
}

module.exports = {
  getAllProducts,
  insertProduct,
  updateProduct,
  deleteProduct,
  getAllOrders,
  insertOrders
};
