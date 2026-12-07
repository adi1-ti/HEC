require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const { getDb } = require('./db');
const { seed } = require('./seed');

const historicalRoutes = require('./routes/historical');
const reportsRoutes = require('./routes/reports');
const modelRoutes = require('./routes/model');
const authRoutes = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend dev server
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Static serving for uploaded report imagery
const uploadsDir = path.join(__dirname, '..', 'uploads');
app.use('/uploads', express.static(uploadsDir));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'Assam Human-Elephant Conflict Monitoring API',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    dataset_coverage: '2010–2024 (Assam State)',
    disclaimer: 'Monitoring and research tool only. Not an emergency dispatch service.'
  });
});

// API Routes
app.use('/api', authRoutes);

// Vercel loads the Express app as a function instead of running startServer().
// Rebuild only the historical SQLite sample in ephemeral /tmp; user reports
// are written to Supabase when USE_SUPABASE_DB=true.
let vercelInitialization;
if (process.env.VERCEL) {
  app.use('/api', async (req, res, next) => {
    try {
      if (!vercelInitialization) {
        vercelInitialization = (async () => {
          await getDb();
          await seed({ includeDemoReports: false });
        })();
      }
      await vercelInitialization;
      next();
    } catch (err) {
      next(err);
    }
  });
}

app.use('/api', historicalRoutes);
app.use('/api', reportsRoutes);
app.use('/api', modelRoutes);

// 404 handler for unknown API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    error: `Endpoint '${req.method} ${req.originalUrl}' not found.`
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[API Error]', err);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal Server Error'
  });
});

// Boot server
async function startServer() {
  try {
    // Ensure DB and seed data exist
    await getDb();
    await seed();

    app.listen(PORT, () => {
      console.log(`=======================================================`);
      console.log(` Assam Human-Elephant Conflict Monitoring Backend API`);
      console.log(` Server running on http://localhost:${PORT}`);
      console.log(` Health check:    http://localhost:${PORT}/api/health`);
      console.log(` Historical data: http://localhost:${PORT}/api/historical-incidents`);
      console.log(` Summary metrics: http://localhost:${PORT}/api/summary`);
      console.log(` Community feed:  http://localhost:${PORT}/api/reports`);
      console.log(` Model status:    http://localhost:${PORT}/api/model/status`);
      console.log(`=======================================================`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = app;
