
const express = require('express');
const path = require('path');
const multer = require('multer');
const app = express();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|gif|webp|svg/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Apenas imagens são permitidas (jpeg, jpg, png, gif, webp, svg)'));
  }
});

app.use(express.json());
app.use(express.static('public'));

// Replit Database setup
const REPLIT_DB_URL = process.env.REPLIT_DB_URL;

// Database helper functions
async function dbGet(key) {
  const response = await fetch(`${REPLIT_DB_URL}/${encodeURIComponent(key)}`);
  if (response.status === 404) return null;
  return await response.text();
}

async function dbSet(key, value) {
  await fetch(REPLIT_DB_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `${encodeURIComponent(key)}=${encodeURIComponent(value)}`
  });
}

async function dbDelete(key) {
  await fetch(`${REPLIT_DB_URL}/${encodeURIComponent(key)}`, {
    method: 'DELETE'
  });
}

async function dbList(prefix = '') {
  const response = await fetch(`${REPLIT_DB_URL}?prefix=${encodeURIComponent(prefix)}`);
  const text = await response.text();
  return text ? text.split('\n').filter(Boolean) : [];
}

// Routes
app.get('/api/items', async (req, res) => {
  try {
    const keys = await dbList('item:');
    const items = [];
    for (const key of keys) {
      const data = await dbGet(key);
      if (data) {
        items.push(JSON.parse(data));
      }
    }
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/items', async (req, res) => {
  try {
    const { id, name, icon, price } = req.body;
    const item = {
      id: id || Date.now().toString(),
      name,
      icon,
      price,
      createdAt: new Date().toISOString()
    };
    await dbSet(`item:${item.id}`, JSON.stringify(item));
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/items/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, icon, price } = req.body;
    const existing = await dbGet(`item:${id}`);
    if (!existing) {
      return res.status(404).json({ error: 'Item not found' });
    }
    const item = {
      ...JSON.parse(existing),
      name,
      icon,
      price,
      updatedAt: new Date().toISOString()
    };
    await dbSet(`item:${id}`, JSON.stringify(item));
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/items/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await dbDelete(`item:${id}`);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/reset-time', async (req, res) => {
  try {
    const resetTime = await dbGet('resetTime') || '11:00';
    res.json({ resetTime });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/reset-time', async (req, res) => {
  try {
    const { resetTime } = req.body;
    await dbSet('resetTime', resetTime);
    res.json({ resetTime });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/upload', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhuma imagem enviada' });
    }
    const imageUrl = `/uploads/${req.file.filename}`;
    res.json({ imageUrl });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🕸️ Server running on port ${PORT}`);
});
