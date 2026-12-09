const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const os = require('os');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PIN = process.env.ADMIN_PIN || '1688';
const TELEGRAM_URL = process.env.TELEGRAM_URL || 'https://t.me/theapmeas';
const validAdminTokens = new Set();

function requireAdmin(req, res, next) {
  const token = req.headers['x-admin-token'];
  if (token && validAdminTokens.has(token)) {
    return next();
  }
  return res.status(401).json({ error: 'Admin PIN required' });
}

// Ensure required directories exist
const PUBLIC_DIR = path.join(__dirname, 'public');
const UPLOADS_DIR = path.join(PUBLIC_DIR, 'uploads');
const DATA_DIR = path.join(__dirname, 'data');
const INVITATIONS_FILE = path.join(DATA_DIR, 'invitations.json');
const SHORTLINKS_FILE = path.join(DATA_DIR, 'shortlinks.json');

[PUBLIC_DIR, UPLOADS_DIR, DATA_DIR].forEach((dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

if (!fs.existsSync(INVITATIONS_FILE)) {
  fs.writeFileSync(INVITATIONS_FILE, JSON.stringify({}, null, 2), 'utf8');
}
if (!fs.existsSync(SHORTLINKS_FILE)) {
  fs.writeFileSync(SHORTLINKS_FILE, JSON.stringify({}, null, 2), 'utf8');
}

// Middleware
app.use(express.json({ limit: '25mb' }));
app.use(express.static(PUBLIC_DIR));

// Multer storage for Pre-Wedding, Cover, Background, and KHQR uploads
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '.jpg').toLowerCase() || '.jpg';
    const unique = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;
    cb(null, unique);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 12 * 1024 * 1024 }, // 12MB per photo
  fileFilter: (_req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

const uploadAudio = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB per MP3
  fileFilter: (_req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('audio/')) {
      cb(null, true);
    } else {
      cb(new Error('Only audio files (MP3/WAV/M4A) are allowed'));
    }
  }
});

// Helper functions for JSON persistence
function readInvitations() {
  try {
    return JSON.parse(fs.readFileSync(INVITATIONS_FILE, 'utf8'));
  } catch {
    return {};
  }
}

function writeInvitations(data) {
  fs.writeFileSync(INVITATIONS_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function readShortLinks() {
  try {
    return JSON.parse(fs.readFileSync(SHORTLINKS_FILE, 'utf8'));
  } catch {
    return {};
  }
}

function writeShortLinks(data) {
  fs.writeFileSync(SHORTLINKS_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function generateShortCode() {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let out = '';
  for (let i = 0; i < 5; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

// ================= API ROUTES =================

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'Theap Meas Digital Invitation API' });
});

// Public shop config (Telegram contact link)
app.get('/api/shop-config', (_req, res) => {
  res.json({ ok: true, telegramUrl: TELEGRAM_URL });
});

// Admin PIN login
app.post('/api/admin/login', (req, res) => {
  const pin = String((req.body && req.body.pin) || '').trim();
  if (pin !== ADMIN_PIN) {
    return res.status(401).json({ ok: false, error: 'លេខសម្ងាត់ PIN មិនត្រឹមត្រូវទេ!' });
  }
  const token = crypto.randomBytes(18).toString('hex');
  validAdminTokens.add(token);
  res.json({ ok: true, token });
});

// Verify existing admin token
app.get('/api/admin/verify', (req, res) => {
  const token = req.headers['x-admin-token'];
  res.json({ ok: Boolean(token && validAdminTokens.has(token)) });
});

// Detect LAN IP so QR codes & links work on phones on the same Wi-Fi
app.get('/api/network-info', (_req, res) => {
  const nets = os.networkInterfaces();
  let lanIp = '';
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal && !net.address.startsWith('169.254.')) {
        lanIp = net.address;
        break;
      }
    }
    if (lanIp) break;
  }
  res.json({
    ok: true,
    lanIp,
    port: PORT,
    lanOrigin: lanIp ? `http://${lanIp}:${PORT}` : ''
  });
});

// Upload single photo (cover, background, khqr) — Admin only
app.post('/api/upload/single', requireAdmin, upload.single('photo'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image file uploaded' });
  }
  res.json({
    ok: true,
    url: `/uploads/${req.file.filename}`,
    filename: req.file.filename
  });
});

// Upload multiple Pre-Wedding photos — Admin only
app.post('/api/upload/prewedding', requireAdmin, upload.array('photos', 12), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: 'No photos uploaded' });
  }
  const urls = req.files.map((f) => ({
    url: `/uploads/${f.filename}`,
    filename: f.filename
  }));
  res.json({ ok: true, photos: urls });
});

// Upload custom MP3 background music — Admin only
app.post('/api/upload/audio', requireAdmin, uploadAudio.single('audio'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No audio file uploaded' });
  }
  res.json({
    ok: true,
    url: `/uploads/${req.file.filename}`,
    filename: req.file.filename
  });
});

// Save or update an invitation and return a shareable ID — Admin only
app.post('/api/invitations', requireAdmin, (req, res) => {
  const payload = req.body;
  if (!payload || typeof payload !== 'object') {
    return res.status(400).json({ error: 'Invalid invitation data' });
  }
  const store = readInvitations();
  const id = payload.id || crypto.randomBytes(4).toString('hex');
  store[id] = {
    ...payload,
    id,
    updatedAt: new Date().toISOString()
  };
  writeInvitations(store);
  res.json({ ok: true, id, sharePath: `/invite/${id}` });
});

// Retrieve saved invitation by ID
app.get('/api/invitations/:id', (req, res) => {
  const store = readInvitations();
  const inv = store[req.params.id];
  if (!inv) {
    return res.status(404).json({ error: 'Invitation not found' });
  }
  res.json({ ok: true, invitation: inv });
});

// Submit RSVP / Wedding Wish for a saved invitation
app.post('/api/invitations/:id/rsvp', (req, res) => {
  const store = readInvitations();
  const inv = store[req.params.id];
  if (!inv) {
    return res.status(404).json({ error: 'Invitation not found' });
  }
  const { name, status, guests, message } = req.body || {};
  if (!name || !message) {
    return res.status(400).json({ error: 'Name and message are required' });
  }
  const newWish = {
    name: String(name).trim(),
    status: String(status || 'ចូលរួម'),
    guests: Number(guests || 1),
    message: String(message).trim(),
    createdAt: new Date().toISOString()
  };
  inv.wishes = [newWish, ...(inv.wishes || [])];
  writeInvitations(store);
  res.json({ ok: true, wish: newWish, wishes: inv.wishes });
});

// Create a short link /i/<code> for a specific guest & seat count — Admin only
app.post('/api/shortlinks', requireAdmin, (req, res) => {
  const { inviteId, guestName, seats } = req.body || {};
  if (!inviteId) {
    return res.status(400).json({ error: 'inviteId is required' });
  }
  const links = readShortLinks();
  const cleanGuest = String(guestName || '').trim();
  const cleanSeats = Number(seats || 0);

  // Reuse existing short code if exact same invite + guest + seats
  const existingCode = Object.keys(links).find(
    (c) =>
      links[c].inviteId === inviteId &&
      links[c].guestName === cleanGuest &&
      Number(links[c].seats || 0) === cleanSeats
  );
  if (existingCode) {
    return res.json({ ok: true, code: existingCode, shortPath: `/i/${existingCode}` });
  }

  let code = generateShortCode();
  while (links[code]) code = generateShortCode();

  links[code] = {
    inviteId,
    guestName: cleanGuest,
    seats: cleanSeats,
    createdAt: new Date().toISOString()
  };
  writeShortLinks(links);
  res.json({ ok: true, code, shortPath: `/i/${code}` });
});

// Resolve a short link code to its invitation + guest metadata
app.get('/api/shortlinks/:code', (req, res) => {
  const links = readShortLinks();
  const entry = links[req.params.code];
  if (!entry) {
    return res.status(404).json({ error: 'Short link not found' });
  }
  const store = readInvitations();
  const inv = store[entry.inviteId];
  if (!inv) {
    return res.status(404).json({ error: 'Invitation not found' });
  }
  res.json({
    ok: true,
    invitation: inv,
    guestName: entry.guestName,
    seats: entry.seats || 0
  });
});

// Serve frontend for shareable /invite/:id and short /i/:code links
app.get('/invite/:id', (_req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

app.get('/i/:code', (_req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

// Error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`✦ Theap Meas Digital Invitation Server running at http://localhost:${PORT}`);
});
