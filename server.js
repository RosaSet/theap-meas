const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const os = require('os');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PIN = process.env.ADMIN_PIN || '1688';
const TELEGRAM_URL = process.env.TELEGRAM_URL || 'https://t.me/set_rosa';

// Optional Supabase Cloud Persistence (Free Tier)
// Auto-strip trailing /rest/v1 or / in case Data API URL was pasted directly
const SUPABASE_URL = (process.env.SUPABASE_URL || '')
  .trim()
  .replace(/\/rest\/v1\/?$/i, '')
  .replace(/\/+$/, '');
const SUPABASE_KEY = (process.env.SUPABASE_SERVICE_KEY || '').trim();
const USE_SUPABASE = Boolean(SUPABASE_URL && SUPABASE_KEY);

const EXPECTED_ADMIN_TOKEN = crypto
  .createHmac('sha256', ADMIN_PIN)
  .update('theap-meas-admin-session-v1')
  .digest('hex');

function isValidAdminToken(token) {
  return Boolean(token && token === EXPECTED_ADMIN_TOKEN);
}

function requireAdmin(req, res, next) {
  const token = req.headers['x-admin-token'];
  if (isValidAdminToken(token)) {
    return next();
  }
  return res.status(401).json({ error: 'Admin PIN required' });
}

// Local directories (fallback when Supabase env vars are not set)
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

// Multer memory storage -> writes either to Supabase Storage or local public/uploads
const memStorage = multer.memoryStorage();

const upload = multer({
  storage: memStorage,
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
  storage: memStorage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB per MP3
  fileFilter: (_req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('audio/')) {
      cb(null, true);
    } else {
      cb(new Error('Only audio files (MP3/WAV/M4A) are allowed'));
    }
  }
});

/* ================= STORAGE & DATABASE ADAPTERS ================= */
function sbHeaders(extra = {}) {
  const base = { apikey: SUPABASE_KEY };
  // Legacy JWT keys (eyJ...) require Authorization: Bearer; new sb_secret_ keys use apikey only!
  if (SUPABASE_KEY.startsWith('eyJ')) {
    base.Authorization = `Bearer ${SUPABASE_KEY}`;
  }
  return Object.assign(base, extra);
}

async function saveUploadedFile(file) {
  const ext = path.extname(file.originalname || '.jpg').toLowerCase() || '.jpg';
  const filename = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;

  if (USE_SUPABASE) {
    const uploadUrl = `${SUPABASE_URL}/storage/v1/object/uploads/${filename}`;
    const res = await fetch(uploadUrl, {
      method: 'POST',
      headers: sbHeaders({
        'Content-Type': file.mimetype || 'application/octet-stream',
        'x-upsert': 'true'
      }),
      body: file.buffer
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`Supabase Storage upload failed: ${txt}`);
    }
    return {
      url: `${SUPABASE_URL}/storage/v1/object/public/uploads/${filename}`,
      filename
    };
  }

  fs.writeFileSync(path.join(UPLOADS_DIR, filename), file.buffer);
  return { url: `/uploads/${filename}`, filename };
}

function readLocalJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return {};
  }
}

function writeLocalJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

async function getInvitationById(id) {
  if (USE_SUPABASE) {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/invitations?id=eq.${encodeURIComponent(id)}&select=data`,
      { headers: sbHeaders() }
    );
    if (!res.ok) return null;
    const rows = await res.json();
    return rows && rows[0] ? rows[0].data : null;
  }
  const store = readLocalJson(INVITATIONS_FILE);
  return store[id] || null;
}

async function upsertInvitation(id, invObj) {
  if (USE_SUPABASE) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/invitations`, {
      method: 'POST',
      headers: sbHeaders({
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates'
      }),
      body: JSON.stringify({
        id,
        data: invObj,
        updated_at: new Date().toISOString()
      })
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`Supabase save invitation failed: ${txt}`);
    }
    return invObj;
  }
  const store = readLocalJson(INVITATIONS_FILE);
  store[id] = invObj;
  writeLocalJson(INVITATIONS_FILE, store);
  return invObj;
}

function generateShortCode() {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let out = '';
  for (let i = 0; i < 5; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

async function createOrGetShortLink(inviteId, guestName, seats) {
  const cleanGuest = String(guestName || '').trim();
  const cleanSeats = Number(seats || 0);

  if (USE_SUPABASE) {
    // Check if an identical short link already exists
    const findUrl =
      `${SUPABASE_URL}/rest/v1/shortlinks?invite_id=eq.${encodeURIComponent(inviteId)}` +
      `&guest_name=eq.${encodeURIComponent(cleanGuest)}&seats=eq.${cleanSeats}&select=code&limit=1`;
    const findRes = await fetch(findUrl, { headers: sbHeaders() });
    if (findRes.ok) {
      const existing = await findRes.json();
      if (existing && existing[0] && existing[0].code) {
        return existing[0].code;
      }
    }

    const code = generateShortCode();
    const insRes = await fetch(`${SUPABASE_URL}/rest/v1/shortlinks`, {
      method: 'POST',
      headers: sbHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        code,
        invite_id: inviteId,
        guest_name: cleanGuest,
        seats: cleanSeats
      })
    });
    if (!insRes.ok) {
      const txt = await insRes.text();
      throw new Error(`Supabase shortlink failed: ${txt}`);
    }
    return code;
  }

  const links = readLocalJson(SHORTLINKS_FILE);
  const existingCode = Object.keys(links).find(
    (c) =>
      links[c].inviteId === inviteId &&
      links[c].guestName === cleanGuest &&
      Number(links[c].seats || 0) === cleanSeats
  );
  if (existingCode) return existingCode;

  let code = generateShortCode();
  while (links[code]) code = generateShortCode();
  links[code] = {
    inviteId,
    guestName: cleanGuest,
    seats: cleanSeats,
    createdAt: new Date().toISOString()
  };
  writeLocalJson(SHORTLINKS_FILE, links);
  return code;
}

async function getShortLinkByCode(code) {
  if (USE_SUPABASE) {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/shortlinks?code=eq.${encodeURIComponent(code)}&select=*`,
      { headers: sbHeaders() }
    );
    if (!res.ok) return null;
    const rows = await res.json();
    if (!rows || !rows[0]) return null;
    return {
      inviteId: rows[0].invite_id,
      guestName: rows[0].guest_name || '',
      seats: Number(rows[0].seats || 0)
    };
  }
  const links = readLocalJson(SHORTLINKS_FILE);
  return links[code] || null;
}

/* ================= API ROUTES ================= */

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'Theap Meas Digital Invitation API',
    storage: USE_SUPABASE ? 'supabase' : 'local'
  });
});

app.get('/api/shop-config', (_req, res) => {
  res.json({ ok: true, telegramUrl: TELEGRAM_URL });
});

app.post('/api/admin/login', (req, res) => {
  const pin = String((req.body && req.body.pin) || '').trim();
  if (pin !== ADMIN_PIN) {
    return res.status(401).json({ ok: false, error: 'លេខសម្ងាត់ PIN មិនត្រឹមត្រូវទេ!' });
  }
  res.json({ ok: true, token: EXPECTED_ADMIN_TOKEN });
});

app.get('/api/admin/verify', (req, res) => {
  const token = req.headers['x-admin-token'];
  res.json({ ok: isValidAdminToken(token) });
});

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
app.post('/api/upload/single', requireAdmin, upload.single('photo'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image file uploaded' });
    const saved = await saveUploadedFile(req.file);
    res.json({ ok: true, ...saved });
  } catch (err) {
    next(err);
  }
});

// Upload multiple Pre-Wedding photos — Admin only
app.post('/api/upload/prewedding', requireAdmin, upload.array('photos', 12), async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No photos uploaded' });
    }
    const photos = await Promise.all(req.files.map(saveUploadedFile));
    res.json({ ok: true, photos });
  } catch (err) {
    next(err);
  }
});

// Upload custom MP3 background music — Admin only
app.post('/api/upload/audio', requireAdmin, uploadAudio.single('audio'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No audio file uploaded' });
    const saved = await saveUploadedFile(req.file);
    res.json({ ok: true, ...saved });
  } catch (err) {
    next(err);
  }
});

// Save or update an invitation — Admin only
app.post('/api/invitations', requireAdmin, async (req, res, next) => {
  try {
    const payload = req.body;
    if (!payload || typeof payload !== 'object') {
      return res.status(400).json({ error: 'Invalid invitation data' });
    }
    const id = payload.id || crypto.randomBytes(4).toString('hex');
    const invObj = {
      ...payload,
      id,
      updatedAt: new Date().toISOString()
    };
    await upsertInvitation(id, invObj);
    res.json({ ok: true, id, sharePath: `/invite/${id}` });
  } catch (err) {
    next(err);
  }
});

// Retrieve saved invitation by ID
app.get('/api/invitations/:id', async (req, res, next) => {
  try {
    const inv = await getInvitationById(req.params.id);
    if (!inv) return res.status(404).json({ error: 'Invitation not found' });
    res.json({ ok: true, invitation: inv });
  } catch (err) {
    next(err);
  }
});

// Submit RSVP / Wedding Wish (public for guests)
app.post('/api/invitations/:id/rsvp', async (req, res, next) => {
  try {
    const inv = await getInvitationById(req.params.id);
    if (!inv) return res.status(404).json({ error: 'Invitation not found' });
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
    await upsertInvitation(req.params.id, inv);
    res.json({ ok: true, wish: newWish, wishes: inv.wishes });
  } catch (err) {
    next(err);
  }
});

// Create a short link /i/<code> — Admin only
app.post('/api/shortlinks', requireAdmin, async (req, res, next) => {
  try {
    const { inviteId, guestName, seats } = req.body || {};
    if (!inviteId) return res.status(400).json({ error: 'inviteId is required' });
    const code = await createOrGetShortLink(inviteId, guestName, seats);
    res.json({ ok: true, code, shortPath: `/i/${code}` });
  } catch (err) {
    next(err);
  }
});

// Resolve a short link code (public for guests)
app.get('/api/shortlinks/:code', async (req, res, next) => {
  try {
    const entry = await getShortLinkByCode(req.params.code);
    if (!entry) return res.status(404).json({ error: 'Short link not found' });
    const inv = await getInvitationById(entry.inviteId);
    if (!inv) return res.status(404).json({ error: 'Invitation not found' });
    res.json({
      ok: true,
      invitation: inv,
      guestName: entry.guestName,
      seats: entry.seats || 0
    });
  } catch (err) {
    next(err);
  }
});

function escapeHtmlAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function sendInvitationHtmlWithOg(req, res, inv, guestName, seats) {
  const indexPath = path.join(PUBLIC_DIR, 'index.html');
  let html = fs.readFileSync(indexPath, 'utf8');

  const proto = (req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
  const host = req.headers['x-forwarded-host'] || req.get('host');
  const origin = `${proto}://${host}`;
  const fullUrl = `${origin}${req.originalUrl}`;

  const siteName = 'ធៀបមាស — Theap Meas';
  const titleKm = (inv && inv.titleKm) || 'សិរីសួស្ដីអាពាហ៍ពិពាហ៍';
  const groom = (inv && inv.groomKm) || '';
  const bride = (inv && inv.brideKm) || '';
  const ogTitle = groom && bride ? `${titleKm} • ${groom} & ${bride}` : titleKm;

  const cleanGuest = String(guestName || (inv && inv.guestName) || 'ភ្ញៀវកិត្តិយស').trim();
  const seatNote = Number(seats || 0) > 0 ? ` (អញ្ជើញចំនួន ${seats} នាក់)` : '';
  const dateNote = inv && inv.dateDisplayKm ? ` • ${inv.dateDisplayKm}` : '';
  const ogDesc = `សូមគោរពអញ្ជើញ ${cleanGuest}${seatNote}${dateNote}`;

  const evtType = (inv && inv.eventType) || 'wedding';
  const isCustomUrl = (u) => Boolean(u && !u.startsWith('data:') && u !== '/images/couple-portrait.jpg');
  const uploadedGallery = (inv && inv.galleryPhotos || []).find(isCustomUrl);
  let rawImg =
    (inv && inv.envelopeStyle === 'envelope-custom-image' && isCustomUrl(inv.customEnvelopeImage) ? inv.customEnvelopeImage : '') ||
    (inv && isCustomUrl(inv.coverPhoto) ? inv.coverPhoto : '') ||
    uploadedGallery ||
    (inv && isCustomUrl(inv.customEnvelopeImage) ? inv.customEnvelopeImage : '') ||
    (inv && isCustomUrl(inv.customBgPhoto) ? inv.customBgPhoto : '') ||
    (evtType === 'wedding' ? '/images/couple-portrait.jpg' : '/images/logo-theap-meas.jpg');

  const ogImage = /^https?:\/\//i.test(rawImg)
    ? rawImg
    : `${origin}${rawImg.startsWith('/') ? '' : '/'}${rawImg}`;

  const ogBlock = `
  <meta name="description" content="${escapeHtmlAttr(ogDesc)}" />
  <link rel="canonical" href="${escapeHtmlAttr(fullUrl)}" />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="km_KH" />
  <meta property="og:site_name" content="${escapeHtmlAttr(siteName)}" />
  <meta property="og:title" content="${escapeHtmlAttr(ogTitle)}" />
  <meta property="og:description" content="${escapeHtmlAttr(ogDesc)}" />
  <meta property="og:image" content="${escapeHtmlAttr(ogImage)}" />
  <meta property="og:image:secure_url" content="${escapeHtmlAttr(ogImage)}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${escapeHtmlAttr(ogTitle)}" />
  <meta property="og:url" content="${escapeHtmlAttr(fullUrl)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtmlAttr(ogTitle)}" />
  <meta name="twitter:description" content="${escapeHtmlAttr(ogDesc)}" />
  <meta name="twitter:image" content="${escapeHtmlAttr(ogImage)}" />`;

  // Remove default homepage OG/Twitter/description tags so every platform reads ONLY the guest's personalized card
  html = html
    .replace(/\s*<meta\s+(?:name="(?:description|twitter:[^"]+)"|property="og:[^"]+")[^>]*>/gi, '')
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlAttr(ogTitle)}</title>${ogBlock}`);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(html);
}

// Serve frontend with dynamic Open Graph preview cards for Telegram / Messenger / Facebook
app.get('/invite/:id', async (req, res) => {
  try {
    const inv = await getInvitationById(req.params.id);
    const guest = req.query.guest || (inv && inv.guestName) || '';
    const seats = Number(req.query.seats || 0);
    return sendInvitationHtmlWithOg(req, res, inv, guest, seats);
  } catch {
    return res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
  }
});

app.get('/i/:code', async (req, res) => {
  try {
    const entry = await getShortLinkByCode(req.params.code);
    const inv = entry ? await getInvitationById(entry.inviteId) : null;
    return sendInvitationHtmlWithOg(
      req,
      res,
      inv,
      entry ? entry.guestName : '',
      entry ? entry.seats : 0
    );
  } catch {
    return res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
  }
});

// Error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(
    `✦ Theap Meas Digital Invitation Server running at http://localhost:${PORT} (storage: ${
      USE_SUPABASE ? 'Supabase Cloud' : 'Local Disk'
    })`
  );
});
