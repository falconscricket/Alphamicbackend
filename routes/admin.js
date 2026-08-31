const express = require('express');
const { pool } = require('../db');

const router = express.Router();

function requireAuth(req, res, next) {
  if (req.session && req.session.isAdmin) return next();
  return res.status(401).json({ error: 'unauthorized' });
}

// POST /admin/login  { username, password }
router.post('/login', express.json(), (req, res) => {
  const { username, password } = req.body || {};
  const okUser = username === process.env.ADMIN_USER;
  const okPass = password === process.env.ADMIN_PASS;
  if (!okUser || !okPass) {
    return res.status(401).json({ error: 'invalid_credentials' });
  }
  req.session.isAdmin = true;
  return res.json({ ok: true });
});

router.post('/logout', (req, res) => {
  req.session = null;
  res.json({ ok: true });
});

router.get('/me', (req, res) => {
  res.json({ isAdmin: !!(req.session && req.session.isAdmin) });
});

// GET /admin/buyers  -> numbered list + stats
router.get('/buyers', requireAuth, async (req, res) => {
  const rows = await pool.query(
    `SELECT id, buyer_uuid, status, ext_version, note, created_at, updated_at, last_seen_at
     FROM buyers ORDER BY id ASC`
  );
  const stats = { total: 0, pending: 0, approved: 0, revoked: 0 };
  for (const r of rows.rows) {
    stats.total++;
    stats[r.status] = (stats[r.status] || 0) + 1;
  }
  res.json({ buyers: rows.rows, stats });
});

// POST /admin/buyers/:id/approve
router.post('/buyers/:id/approve', requireAuth, async (req, res) => {
  await pool.query(
    `UPDATE buyers SET status = 'approved', updated_at = now() WHERE id = $1`,
    [req.params.id]
  );
  res.json({ ok: true });
});

// POST /admin/buyers/:id/revoke
router.post('/buyers/:id/revoke', requireAuth, async (req, res) => {
  await pool.query(
    `UPDATE buyers SET status = 'revoked', updated_at = now() WHERE id = $1`,
    [req.params.id]
  );
  res.json({ ok: true });
});

module.exports = router;
