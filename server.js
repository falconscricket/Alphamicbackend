require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieSession = require('cookie-session');
const path = require('path');

const { init } = require('./db');
const licenseRoutes = require('./routes/license');
const adminRoutes = require('./routes/admin');

const app = express();

app.use(cors()); // extension calls this from a chrome-extension:// origin
app.use(
  cookieSession({
    name: 'session',
    secret: process.env.SESSION_SECRET || 'change-me-please',
    maxAge: 12 * 60 * 60 * 1000, // 12h
    sameSite: 'lax',
  })
);

app.use('/api', licenseRoutes);
app.use('/admin', adminRoutes);
app.use('/admin', express.static(path.join(__dirname, 'public/admin')));

app.get('/', (req, res) => res.send('Alpha license server is running.'));

const PORT = process.env.PORT || 3000;

init()
  .then(() => {
    app.listen(PORT, () => console.log(`listening on ${PORT}`));
  })
  .catch((err) => {
    console.error('DB init failed', err);
    process.exit(1);
  });
