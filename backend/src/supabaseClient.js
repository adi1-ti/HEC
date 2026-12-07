const { createClient } = require('@supabase/supabase-js');

function getConfig() {
  const url = (process.env.SUPABASE_URL || '').trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const anonKey = (process.env.SUPABASE_ANON_KEY || '').trim();
  const useSupabaseDb = String(process.env.USE_SUPABASE_DB || '').toLowerCase() === 'true';
  const adminEmails = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map(e => e.trim().toLowerCase())
    .filter(Boolean);

  return {
    url,
    serviceRoleKey,
    anonKey,
    key: serviceRoleKey || anonKey,
    useSupabaseDb,
    adminEmails
  };
}

function isSupabaseAuthConfigured() {
  const cfg = getConfig();
  return Boolean(cfg.url && cfg.key);
}

function isSupabaseDbConfigured() {
  const cfg = getConfig();
  return Boolean(cfg.useSupabaseDb && cfg.url && cfg.serviceRoleKey);
}

// Community report operations run with the signed-in user's JWT so Supabase
// RLS remains the authorization boundary. They do not need a service key.
function isSupabaseReportsDbConfigured() {
  const cfg = getConfig();
  return Boolean(cfg.useSupabaseDb && cfg.url && cfg.anonKey);
}

function createAdminClient() {
  const cfg = getConfig();
  if (!cfg.url || !cfg.key) return null;
  return createClient(cfg.url, cfg.key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
}

function createTokenClient(token) {
  const cfg = getConfig();
  const key = cfg.anonKey || cfg.serviceRoleKey;
  if (!cfg.url || !key) return null;
  return createClient(cfg.url, key, {
    global: {
      headers: {
        Authorization: `Bearer ${token}`
      }
    },
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
}

async function resolveUserProfile(user, token) {
  const cfg = getConfig();
  const email = (user.email || '').toLowerCase();
  const metaName = user.user_metadata?.full_name || '';
  const metaDistrict = user.user_metadata?.district || '';

  // 1. Check secure app_metadata.role (cannot be edited by end users)
  let role = user.app_metadata?.role === 'official' || user.app_metadata?.role === 'admin'
    ? 'official'
    : 'public';
  let fullName = metaName;
  let division = '';

  // 2. Check ADMIN_EMAILS allowlist in backend .env
  if (email && cfg.adminEmails.includes(email)) {
    role = 'official';
  }

  // 3. Check public.profiles table in Supabase if present
  try {
    const client = cfg.serviceRoleKey ? createAdminClient() : createTokenClient(token);
    if (client) {
      const { data, error } = await client
        .from('profiles')
        .select('role, full_name, division, district')
        .eq('id', user.id)
        .maybeSingle();

      if (!error && data) {
        if (data.role === 'official' || data.role === 'admin') {
          role = 'official';
        }
        if (data.full_name) fullName = data.full_name;
        if (data.division) division = data.division;
      }
    }
  } catch (err) {
    // profiles table may not exist yet; fall back cleanly to metadata / allowlist
  }

  return {
    id: user.id,
    email: user.email,
    full_name: fullName || user.email,
    district: metaDistrict,
    division,
    role
  };
}

module.exports = {
  getConfig,
  isSupabaseAuthConfigured,
  isSupabaseDbConfigured,
  isSupabaseReportsDbConfigured,
  createAdminClient,
  createTokenClient,
  resolveUserProfile
};
