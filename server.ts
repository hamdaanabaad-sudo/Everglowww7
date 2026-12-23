import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'trees.json');

const VALID_SPECIES = new Set(['nordic-pine', 'blue-spruce', 'snow-frosted', 'midnight-fir']);
const VALID_TOPPERS = new Set(['gold-star', 'bethlehem', 'silver-snowflake', 'velvet-bow', 'angel']);
const VALID_LIGHT_COLORS = new Set([
  'warm-gold',
  'multicolor',
  'champagne-white',
  'cranberry-glow',
  'ice-blue',
  'off',
]);
const VALID_LIGHT_PATTERNS = new Set(['twinkle', 'steady', 'cascade', 'breathe']);
const VALID_GARLANDS = new Set([
  'gold-beads',
  'crimson-ribbon',
  'tinsel-silver',
  'popcorn-cranberry',
  'none',
]);
const VALID_ORNAMENTS = new Set([
  'bauble-crimson',
  'bauble-gold',
  'bauble-emerald',
  'bauble-navy',
  'bauble-pearl',
  'candy-cane',
  'snowflake',
  'bell',
  'gingerbread',
  'pinecone',
  'heart-ornament',
  'star-ornament',
]);
const VALID_SHAPES = new Set(['square', 'tall', 'wide', 'cylinder', 'heart', 'star']);
const VALID_PATTERNS = new Set(['solid', 'stripes', 'dots', 'plaid', 'snow']);
const VALID_BOWS = new Set(['double-loop', 'rosette', 'classic-cross']);
const HEX_RE = /^#[0-9A-Fa-f]{6}$/;
const ID_RE = /^[a-zA-Z0-9_-]{3,64}$/;

interface StoredOrnament {
  id: string;
  type: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

interface StoredGift {
  id: string;
  senderName: string;
  message: string;
  shape: string;
  boxColor: string;
  ribbonColor: string;
  pattern: string;
  bowStyle: string;
  createdAt: string;
  openedAt: string | null;
}

interface StoredTree {
  id: string;
  editKey: string;
  ownerName: string;
  title: string;
  species: string;
  topper: string;
  lightColorway: string;
  lightPattern: string;
  garland: string;
  ornaments: StoredOrnament[];
  gifts: StoredGift[];
  createdAt: string;
  updatedAt: string;
}

interface DatabaseShape {
  trees: Record<string, StoredTree>;
}

function loadDb(): DatabaseShape {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
      const initial: DatabaseShape = { trees: {} };
      fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && parsed.trees && typeof parsed.trees === 'object') {
      return parsed as DatabaseShape;
    }
  } catch (err) {
    console.error('Failed to read trees store, initializing fresh store:', err);
  }
  return { trees: {} };
}

function saveDb(db: DatabaseShape): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmp = `${DATA_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
    fs.renameSync(tmp, DATA_FILE);
  } catch (err) {
    console.error('Failed to persist trees store:', err);
  }
}

function sanitizeText(value: unknown, maxLen: number, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  return value.trim().slice(0, maxLen);
}

function clamp(value: unknown, min: number, max: number, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

function sanitizeOrnaments(input: unknown): StoredOrnament[] {
  if (!Array.isArray(input)) return [];
  return input
    .slice(0, 60)
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const rec = item as Record<string, unknown>;
      const type = typeof rec.type === 'string' && VALID_ORNAMENTS.has(rec.type)
        ? rec.type
        : 'bauble-gold';
      const id = typeof rec.id === 'string' && ID_RE.test(rec.id)
        ? rec.id
        : `orn-${crypto.randomBytes(4).toString('hex')}`;
      return {
        id,
        type,
        x: Math.round(clamp(rec.x, 12, 88, 50) * 10) / 10,
        y: Math.round(clamp(rec.y, 12, 82, 50) * 10) / 10,
        scale: Math.round(clamp(rec.scale, 0.6, 1.5, 1) * 100) / 100,
        rotation: Math.round(clamp(rec.rotation, -35, 35, 0)),
      };
    })
    .filter((o): o is StoredOrnament => o !== null);
}

function toPublicTree(tree: StoredTree) {
  const { editKey: _hidden, ...pub } = tree;
  return pub;
}

function makeSlug(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 20) || 'holiday';
  const suffix = crypto.randomBytes(3).toString('hex');
  return `${base}-${suffix}`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  const db = loadDb();

  // Fetch a tree by ID
  app.get('/api/trees/:id', (req, res) => {
    const id = req.params.id;
    if (!ID_RE.test(id)) {
      res.status(400).json({ error: 'Invalid tree ID' });
      return;
    }
    const tree = db.trees[id];
    if (!tree) {
      res.status(404).json({ error: 'Tree not found' });
      return;
    }
    res.json(toPublicTree(tree));
  });

  // Create a new tree
  app.post('/api/trees', (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const ownerName = sanitizeText(body.ownerName, 40) || 'Friend';
    const requestedId = typeof body.id === 'string' && ID_RE.test(body.id) ? body.id : '';
    const id = requestedId && !db.trees[requestedId] ? requestedId : makeSlug(ownerName);
    const editKey = crypto.randomBytes(16).toString('hex');
    const now = new Date().toISOString();

    const tree: StoredTree = {
      id,
      editKey,
      ownerName,
      title: sanitizeText(body.title, 70) || `${ownerName}'s Christmas Tree`,
      species: VALID_SPECIES.has(body.species) ? body.species : 'nordic-pine',
      topper: VALID_TOPPERS.has(body.topper) ? body.topper : 'gold-star',
      lightColorway: VALID_LIGHT_COLORS.has(body.lightColorway) ? body.lightColorway : 'warm-gold',
      lightPattern: VALID_LIGHT_PATTERNS.has(body.lightPattern) ? body.lightPattern : 'twinkle',
      garland: VALID_GARLANDS.has(body.garland) ? body.garland : 'gold-beads',
      ornaments: sanitizeOrnaments(body.ornaments),
      gifts: [],
      createdAt: now,
      updatedAt: now,
    };

    db.trees[id] = tree;
    saveDb(db);
    res.status(201).json({ tree: toPublicTree(tree), editKey });
  });

  // Update tree appearance & ornaments
  app.put('/api/trees/:id', (req, res) => {
    const id = req.params.id;
    if (!ID_RE.test(id)) {
      res.status(400).json({ error: 'Invalid tree ID' });
      return;
    }
    const existing = db.trees[id];
    const body = req.body && typeof req.body === 'object' ? req.body : {};

    if (!existing) {
      res.status(404).json({ error: 'Tree not found' });
      return;
    }

    const headerKey = req.header('x-edit-key');
    if (existing.editKey && headerKey && headerKey !== existing.editKey) {
      res.status(403).json({ error: 'Only the tree owner can decorate this tree' });
      return;
    }
    if (existing.editKey && !headerKey) {
      res.status(403).json({ error: 'Missing owner key' });
      return;
    }

    if (typeof body.ownerName === 'string') {
      const cleaned = sanitizeText(body.ownerName, 40);
      if (cleaned) existing.ownerName = cleaned;
    }
    if (typeof body.title === 'string') {
      const cleaned = sanitizeText(body.title, 70);
      if (cleaned) existing.title = cleaned;
    }
    if (VALID_SPECIES.has(body.species)) existing.species = body.species;
    if (VALID_TOPPERS.has(body.topper)) existing.topper = body.topper;
    if (VALID_LIGHT_COLORS.has(body.lightColorway)) existing.lightColorway = body.lightColorway;
    if (VALID_LIGHT_PATTERNS.has(body.lightPattern)) existing.lightPattern = body.lightPattern;
    if (VALID_GARLANDS.has(body.garland)) existing.garland = body.garland;
    if (Array.isArray(body.ornaments)) existing.ornaments = sanitizeOrnaments(body.ornaments);
    existing.updatedAt = new Date().toISOString();

    saveDb(db);
    res.json(toPublicTree(existing));
  });

  // Add a gift under a tree
  app.post('/api/trees/:id/gifts', (req, res) => {
    const id = req.params.id;
    if (!ID_RE.test(id)) {
      res.status(400).json({ error: 'Invalid tree ID' });
      return;
    }
    const tree = db.trees[id];
    if (!tree) {
      res.status(404).json({ error: 'Tree not found' });
      return;
    }
    if (tree.gifts.length >= 120) {
      res.status(400).json({ error: 'This tree already has the maximum number of gifts' });
      return;
    }
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const senderName = sanitizeText(body.senderName, 36);
    const message = sanitizeText(body.message, 600);
    if (!senderName) {
      res.status(400).json({ error: 'Please enter your name' });
      return;
    }
    if (!message) {
      res.status(400).json({ error: 'Please write a message for the gift card' });
      return;
    }

    const gift: StoredGift = {
      id: `gift-${crypto.randomBytes(5).toString('hex')}`,
      senderName,
      message,
      shape: VALID_SHAPES.has(body.shape) ? body.shape : 'square',
      boxColor: typeof body.boxColor === 'string' && HEX_RE.test(body.boxColor) ? body.boxColor : '#A92C33',
      ribbonColor:
        typeof body.ribbonColor === 'string' && HEX_RE.test(body.ribbonColor) ? body.ribbonColor : '#E5BD68',
      pattern: VALID_PATTERNS.has(body.pattern) ? body.pattern : 'solid',
      bowStyle: VALID_BOWS.has(body.bowStyle) ? body.bowStyle : 'double-loop',
      createdAt: new Date().toISOString(),
      openedAt: null,
    };

    tree.gifts.push(gift);
    tree.updatedAt = new Date().toISOString();
    saveDb(db);
    res.status(201).json({ gift, tree: toPublicTree(tree) });
  });

  // Mark a gift as opened
  app.post('/api/trees/:id/gifts/:giftId/open', (req, res) => {
    const { id, giftId } = req.params;
    if (!ID_RE.test(id) || !ID_RE.test(giftId)) {
      res.status(400).json({ error: 'Invalid ID' });
      return;
    }
    const tree = db.trees[id];
    if (!tree) {
      res.status(404).json({ error: 'Tree not found' });
      return;
    }
    const headerKey = req.header('x-edit-key');
    if (tree.editKey && headerKey !== tree.editKey) {
      res.status(403).json({ error: 'Only the tree owner can open gifts under this tree' });
      return;
    }
    const gift = tree.gifts.find((g) => g.id === giftId);
    if (!gift) {
      res.status(404).json({ error: 'Gift not found' });
      return;
    }
    if (!gift.openedAt) {
      gift.openedAt = new Date().toISOString();
      tree.updatedAt = new Date().toISOString();
      saveDb(db);
    }
    res.json({ gift, tree: toPublicTree(tree) });
  });

  // Delete a gift (owner only)
  app.delete('/api/trees/:id/gifts/:giftId', (req, res) => {
    const { id, giftId } = req.params;
    if (!ID_RE.test(id) || !ID_RE.test(giftId)) {
      res.status(400).json({ error: 'Invalid ID' });
      return;
    }
    const tree = db.trees[id];
    if (!tree) {
      res.status(404).json({ error: 'Tree not found' });
      return;
    }
    const headerKey = req.header('x-edit-key');
    if (tree.editKey && headerKey !== tree.editKey) {
      res.status(403).json({ error: 'Only the tree owner can remove gifts' });
      return;
    }
    tree.gifts = tree.gifts.filter((g) => g.id !== giftId);
    tree.updatedAt = new Date().toISOString();
    saveDb(db);
    res.json(toPublicTree(tree));
  });

  // Mount Vite middleware in dev, or static files in prod
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: process.env.DISABLE_HMR === 'true' ? null : undefined,
      },
      appType: 'custom',
    });

    // When HMR is disabled in middleware mode, serve Vite's style/context helpers
    // without triggering the top-level WebSocket connection to port 24678.
    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result) {
          next();
          return;
        }
        const code = result.code.replace(
          'transport.connect(createHMRHandler(handleMessage));',
          '/* HMR WebSocket disabled in server middlewareMode */'
        );
        res.status(200).set({ 'Content-Type': 'application/javascript' }).end(code);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);

    app.get('*', async (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        const template = fs.readFileSync(indexPath, 'utf8');
        let html = await vite.transformIndexHtml(req.originalUrl, template);
        html = html.replace(/<script\s+type="module"\s+src="\/@vite\/client"><\/script>\s*/i, '');
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Everglow running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
