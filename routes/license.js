const express = require('express');
const { pool } = require('../db');

const router = express.Router();

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// POST /api/activate  { buyerUuid, extVersion }
// Called once by the extension on first install. Idempotent — if the buyer
// already exists it just returns their current status instead of erroring.
router.post('/activate', express.json(), async (req, res) => {
  const { buyerUuid, extVersion } = req.body || {};
  if (!buyerUuid || !UUID_RE.test(buyerUuid)) {
    return res.status(400).json({ error: 'invalid_buyer_uuid' });
  }

  const existing = await pool.query('SELECT id, status FROM buyers WHERE buyer_uuid = $1', [buyerUuid]);
  if (existing.rows.length) {
    await pool.query('UPDATE buyers SET last_seen_at = now() WHERE id = $1', [existing.rows[0].id]);
    return res.json({ id: existing.rows[0].id, status: existing.rows[0].status });
  }

  const inserted = await pool.query(
    `INSERT INTO buyers (buyer_uuid, ext_version, last_seen_at)
     VALUES ($1, $2, now())
     RETURNING id, status`,
    [buyerUuid, extVersion || null]
  );
  return res.json({ id: inserted.rows[0].id, status: inserted.rows[0].status });
});

// GET /api/check?buyerUuid=...
// Polled periodically by the extension to see if the owner approved/revoked it.
router.get('/check', async (req, res) => {
  const { buyerUuid } = req.query;
  if (!buyerUuid || !UUID_RE.test(String(buyerUuid))) {
    return res.status(400).json({ error: 'invalid_buyer_uuid' });
  }

  const result = await pool.query('SELECT id, status FROM buyers WHERE buyer_uuid = $1', [buyerUuid]);
  if (!result.rows.length) {
    return res.status(404).json({ error: 'not_found' });
  }

  await pool.query('UPDATE buyers SET last_seen_at = now() WHERE id = $1', [result.rows[0].id]);
  return res.json({ id: result.rows[0].id, status: result.rows[0].status });
});

module.exports = router;
