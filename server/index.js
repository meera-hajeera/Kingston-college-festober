require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const { initDatabase, uploadsDir } = require('./db');
const { seedDatabase } = require('./seed');

const authRoutes = require('./routes/auth');
const eventsRoutes = require('./routes/events');
const registrationsRoutes = require('./routes/registrations');
const paymentsRoutes = require('./routes/payments');
const schedulesRoutes = require('./routes/schedules');
const foodRoutes = require('./routes/food');
const announcementsRoutes = require('./routes/announcements');
const resultsRoutes = require('./routes/results');
const audienceRoutes = require('./routes/audience');
const adminRoutes = require('./routes/admin');
const contactRoutes = require('./routes/contact');

initDatabase();
seedDatabase();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(uploadsDir));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Kingston College FESTOBER API', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/registrations', registrationsRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/schedules', schedulesRoutes);
app.use('/api/food', foodRoutes);
app.use('/api/announcements', announcementsRoutes);
app.use('/api/results', resultsRoutes);
app.use('/api/audience', audienceRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/contact', contactRoutes);

// Serve built frontend in production if present
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`FESTOBER Backend running at http://localhost:${PORT}`);
});
