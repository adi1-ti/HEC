import { supabase } from './supabase';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function getAuthHeaders() {
  if (!supabase) return {};
  try {
    const { data } = await supabase.auth.getSession();
    const token = data?.session?.access_token;
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
}

export async function fetchHealth() {
  const res = await fetch(`${API_BASE_URL}/health`);
  if (!res.ok) throw new Error('Health check failed');
  return res.json();
}

export async function fetchAuthStatus() {
  const res = await fetch(`${API_BASE_URL}/auth/status`);
  if (!res.ok) throw new Error('Failed to fetch auth status');
  return res.json();
}

export async function fetchCurrentUser(tokenOverride = null) {
  const headers = tokenOverride
    ? { Authorization: `Bearer ${tokenOverride}` }
    : await getAuthHeaders();

  const res = await fetch(`${API_BASE_URL}/auth/me`, { headers });
  if (!res.ok) return null;
  return res.json();
}

export async function fetchSummary() {
  const res = await fetch(`${API_BASE_URL}/summary`);
  if (!res.ok) throw new Error('Failed to fetch summary metrics');
  return res.json();
}

export async function fetchHistoricalIncidents(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '' && val !== 'All') {
      params.append(key, val);
    }
  });

  const url = `${API_BASE_URL}/historical-incidents?${params.toString()}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch historical incidents');
  return res.json();
}

export async function fetchCommunityReports(filters = {}) {
  const authHeaders = await getAuthHeaders();
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '' && val !== 'All') {
      params.append(key, val);
    }
  });

  const url = `${API_BASE_URL}/reports?${params.toString()}`;
  const res = await fetch(url, { headers: authHeaders });
  if (!res.ok) throw new Error('Failed to fetch community reports');
  return res.json();
}

export async function submitCommunityReport(formData) {
  const authHeaders = await getAuthHeaders();
  const options = {
    method: 'POST',
    headers: { ...authHeaders }
  };

  if (formData instanceof FormData) {
    options.body = formData;
  } else {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(formData);
  }

  const res = await fetch(`${API_BASE_URL}/reports`, options);
  const data = await res.json();
  if (!res.ok) {
    const errorMsg = data.errors ? data.errors.join('; ') : (data.detail || data.error || 'Failed to submit report');
    throw new Error(errorMsg);
  }
  return data;
}

export async function updateReportStatus(reportId, updatePayload) {
  const authHeaders = await getAuthHeaders();
  const res = await fetch(`${API_BASE_URL}/reports/${reportId}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders
    },
    body: JSON.stringify(updatePayload)
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to update report status');
  }
  return data;
}

export async function fetchModelStatus() {
  const res = await fetch(`${API_BASE_URL}/model/status`);
  if (!res.ok) throw new Error('Failed to fetch model status');
  return res.json();
}

export async function requestModelPrediction(payload) {
  const res = await fetch(`${API_BASE_URL}/model/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}
