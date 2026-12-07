const express = require('express');
const router = express.Router();
const { isSupabaseAuthConfigured, isSupabaseReportsDbConfigured } = require('../supabaseClient');
const { optionalAuth } = require('../middleware/auth');

// GET /api/auth/status
router.get('/auth/status', (req, res) => {
  const configured = isSupabaseAuthConfigured();
  res.json({
    success: true,
    supabase_auth_configured: configured,
    supabase_db_configured: isSupabaseReportsDbConfigured(),
    supabase_reports_configured: isSupabaseReportsDbConfigured(),
    mode: configured ? 'supabase' : 'local-open',
    message: configured
      ? 'Supabase authentication is active. Public sign-in is required to submit reports; Forest Official role is required for review updates.'
      : 'Supabase authentication keys are not configured yet in .env; running in open local development mode.'
  });
});

// GET /api/auth/me
router.get('/auth/me', optionalAuth, (req, res) => {
  if (!isSupabaseAuthConfigured()) {
    return res.json({
      success: true,
      supabase_auth_configured: false,
      user: null
    });
  }

  if (!req.user) {
    return res.status(401).json({
      success: false,
      supabase_auth_configured: true,
      error: 'Not authenticated'
    });
  }

  res.json({
    success: true,
    supabase_auth_configured: true,
    user: req.user
  });
});

module.exports = router;
