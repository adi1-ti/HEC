import React, { useCallback, useEffect, useState } from 'react';
import { Clock3, RefreshCw, ClipboardList } from 'lucide-react';
import { fetchCommunityReports } from '../services/api';

const statusColor = (status) => status === 'Verified' ? '#0369a1' : status === 'Rejected' ? '#b91c1c' : status === 'Needs More Information' ? '#7c3aed' : status === 'Under Review' ? '#b45309' : '#475569';

export default function MyReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { const result = await fetchCommunityReports({ mine: true }); setReports(result.reports || []); }
    catch (err) { setError(err.message || 'Could not load your reports.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  return <div className="page-shell">
    <div className="ops-card">
      <div className="ops-card-title">
        <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}><ClipboardList size={19} color="#15803d" /> My Reports</span>
        <button onClick={load} className="btn-secondary" aria-label="Refresh reports"><RefreshCw size={14} /> Refresh</button>
      </div>
      <p style={{ color: '#64746b', fontSize: '.82rem', marginTop: 6 }}>Track review decisions and follow-up requests for reports you submitted.</p>
    </div>
    {error && <div className="ops-card" role="alert" style={{ color: '#b91c1c' }}>{error}</div>}
    {!loading && !error && reports.length === 0 && <div className="ops-card" style={{ textAlign: 'center', padding: 28, color: '#64746b' }}>You have not submitted any reports yet.</div>}
    {reports.map(report => <article className="ops-card" key={report.id}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div><div style={{ fontWeight: 700, color: '#0f1f17' }}>Report #{report.id} · {report.incident_type}</div><div style={{ color: '#475569', fontSize: '.8rem', marginTop: 4 }}>{report.village_name}, {report.district} · {report.incident_date}</div></div>
        <span style={{ alignSelf: 'flex-start', color: statusColor(report.status), background: '#f8faf9', border: `1px solid ${statusColor(report.status)}55`, padding: '4px 10px', borderRadius: 999, fontSize: '.75rem', fontWeight: 700 }}>{report.status}</span>
      </div>
      {report.status === 'Needs More Information' && <div style={{ marginTop: 12, padding: 12, borderRadius: 8, background: '#f5f3ff', border: '1px solid #ddd6fe', color: '#4c1d95', fontSize: '.82rem' }}><strong>Follow-up requested:</strong> {report.review_notes || 'Please contact the reviewing forest office.'}</div>}
      {report.review_notes && report.status !== 'Needs More Information' && <p style={{ marginTop: 10, color: '#475569', fontSize: '.8rem' }}><strong>Latest review note:</strong> {report.review_notes}</p>}
      <div style={{ marginTop: 14, borderTop: '1px solid #e2e8e4', paddingTop: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '.75rem', fontWeight: 700, color: '#334139', marginBottom: 8 }}><Clock3 size={14} /> Status history</div>
        {(report.status_history || []).length === 0 ? <div style={{ fontSize: '.75rem', color: '#64746b' }}>History will appear as this report is reviewed.</div> : <ol style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 8 }}>{report.status_history.map(event => <li key={event.id} style={{ color: '#475569', fontSize: '.76rem' }}><strong style={{ color: statusColor(event.status) }}>{event.status}</strong> · {new Date(event.created_at).toLocaleString()} {event.actor_name ? `· ${event.actor_name}` : ''}{event.notes ? <div style={{ marginTop: 2 }}>{event.notes}</div> : null}</li>)}</ol>}
      </div>
    </article>)}
    {loading && <div className="ops-card" style={{ color: '#64746b' }}>Loading your reports…</div>}
  </div>;
}
