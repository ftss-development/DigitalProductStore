const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// ---------------------------------------------------------------------------
// Helper: generate a license key
// ---------------------------------------------------------------------------
function generateLicenseKey() {
  const part = () => Math.random().toString(36).substring(2, 6).toUpperCase();
  return `KEY-${part()}-${part()}-${part()}-${part()}`;
}

// ---------------------------------------------------------------------------
// Product Endpoints
// ---------------------------------------------------------------------------

// GET all products
app.get('/api/products', (req, res) => {
  try {
    const products = db.getAllProducts();
    res.json(products);
  } catch (err) {
    console.error('[GET /api/products]', err);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// POST — add a product
app.post('/api/products', (req, res) => {
  try {
    const newProduct = {
      ...req.body,
      id: `prod-${Date.now()}`
    };
    const inserted = db.insertProduct(newProduct);
    res.status(201).json(inserted);
  } catch (err) {
    console.error('[POST /api/products]', err);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// PUT — update a product
app.put('/api/products/:id', (req, res) => {
  try {
    const { id } = req.params;
    const updated = db.updateProduct(id, req.body);

    if (!updated) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(updated);
  } catch (err) {
    console.error('[PUT /api/products/:id]', err);
    res.status(500).json({ error: 'Failed to update product' });
  }
});

// DELETE — remove a product
app.delete('/api/products/:id', (req, res) => {
  try {
    const { id } = req.params;
    const deleted = db.deleteProduct(id);

    if (!deleted) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({ success: true, message: `Product ${id} deleted` });
  } catch (err) {
    console.error('[DELETE /api/products/:id]', err);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

// ---------------------------------------------------------------------------
// Order Endpoints
// ---------------------------------------------------------------------------

// GET all orders
app.get('/api/orders', (req, res) => {
  try {
    const orders = db.getAllOrders();
    res.json(orders);
  } catch (err) {
    console.error('[GET /api/orders]', err);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// ---------------------------------------------------------------------------
// Checkout Endpoint — transactional order creation
// ---------------------------------------------------------------------------

// POST — simulate checkout
// All order rows for a cart are inserted in a single atomic SQLite transaction.
// If anything fails mid-insertion, the entire checkout is rolled back (no partial orders).
app.post('/api/checkout', (req, res) => {
  const { email, items } = req.body;

  if (!email || !items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Invalid checkout request' });
  }

  try {
    const dateStr = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    // Build the order rows to insert
    const newOrders = [];

    for (const item of items) {
      for (let i = 0; i < item.quantity; i++) {
        const orderId = `ord-${Math.floor(100000 + Math.random() * 900000)}`;
        const licenseKey = item.product.requiresKey ? generateLicenseKey() : undefined;

        newOrders.push({
          id: orderId,
          customerEmail: email.trim(),
          productId: item.product.id,
          productTitle: item.product.title,
          price: item.product.price,
          date: dateStr,
          licenseKey
        });
      }
    }

    // Atomically insert all orders; throws on failure (triggers rollback)
    db.insertOrders(newOrders);

    res.status(201).json(newOrders);
  } catch (err) {
    console.error('[POST /api/checkout]', err);
    res.status(500).json({ error: 'Checkout failed. Transaction was rolled back.' });
  }
});

// ---------------------------------------------------------------------------
// Start server
// ---------------------------------------------------------------------------

app.listen(PORT, () => {
  console.log(`[server] Running on http://localhost:${PORT}`);
  console.log(`[server] SQLite database: ${require('path').join(__dirname, 'data', 'store.db')}`);
});
