const {
  isSupabaseAuthConfigured,
  createAdminClient,
  resolveUserProfile
} = require('../supabaseClient');

async function extractAndVerifyUser(req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.slice(7).trim();
  if (!token) return null;

  const client = createAdminClient();
  if (!client) return null;

  const { data, error } = await client.auth.getUser(token);
  if (error || !data?.user) {
    return null;
  }

  return resolveUserProfile(data.user, token);
}

async function optionalAuth(req, res, next) {
  try {
    if (isSupabaseAuthConfigured()) {
      req.user = await extractAndVerifyUser(req);
    } else {
      req.user = null;
    }
    next();
  } catch (err) {
    req.user = null;
    next();
  }
}

async function requireAuth(req, res, next) {
  if (!isSupabaseAuthConfigured()) {
    // Allow local development without Supabase secrets until configured
    req.user = null;
    return next();
  }

  try {
    const user = await extractAndVerifyUser(req);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required. Please sign in with your account to continue.'
      });
    }
    req.user = user;
    next();
  } catch (err) {
    console.error('[Auth Error]', err);
    return res.status(401).json({
      success: false,
      error: 'Invalid or expired authentication session. Please sign in again.'
    });
  }
}

async function requireOfficial(req, res, next) {
  if (!isSupabaseAuthConfigured()) {
    req.user = null;
    return next();
  }

  try {
    const user = await extractAndVerifyUser(req);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Sign in required. Forest Official / Administrator authorization is needed to review reports.'
      });
    }

    if (user.role !== 'official' && user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Only verified Forest Officials or Administrators can update report review statuses.'
      });
    }

    req.user = user;
    next();
  } catch (err) {
    console.error('[Auth Official Error]', err);
    return res.status(401).json({
      success: false,
      error: 'Invalid or expired authentication session.'
    });
  }
}

module.exports = {
  optionalAuth,
  requireAuth,
  requireOfficial
};
