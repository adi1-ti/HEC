import React from 'react';
import { PlusCircle, ExternalLink } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function QuickReportsPanel({ reports = [], onNavigateToReport, onNavigateToAdmin }) {
  const { isOfficial, isAuthenticated } = useAuth();
  return (
    <div className="ops-card">
      <div className="ops-card-title">
        <span>{isOfficial ? 'Recent Community Reports' : 'My Recent Reports'}</span>
        <button
          onClick={onNavigateToReport}
          className="btn-primary"
          style={{ padding: '4px 10px', fontSize: '0.7rem', borderRadius: '6px', gap: '4px' }}
        >
          <PlusCircle size={12} />
          <span>New Report</span>
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '240px', overflowY: 'auto' }}>
        {reports.length === 0 ? (
          <div style={{ padding: '16px', textAlign: 'center', color: '#64746b', fontSize: '0.76rem' }}>
            {isAuthenticated ? 'No reports submitted yet.' : 'Sign in to submit reports and track their review status.'}
          </div>
        ) : (
          reports.slice(0, 4).map((rep) => {
            const isVerified = rep.status === 'Verified';
            const isReview = rep.status === 'Under Review';
            const badgeColor = isVerified ? '#0369a1' : isReview ? '#b45309' : '#475569';
            const badgeBg = isVerified ? '#f0f9ff' : isReview ? '#fffbeb' : '#f1f5f9';
            const badgeBorder = isVerified ? '#bae6fd' : isReview ? '#fde68a' : '#cbd5e1';

            return (
              <div
                key={rep.id}
                style={{
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border-light)',
                  borderRadius: '8px',
                  padding: '9px 11px',
                  fontSize: '0.75rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3px', gap: '6px' }}>
                  <span style={{ fontWeight: 600, color: '#0f1f17' }}>
                    {rep.incident_type}
                  </span>
                  <span
                    style={{
                      fontSize: '0.66rem',
                      fontWeight: 600,
                      color: badgeColor,
                      background: badgeBg,
                      padding: '1px 7px',
                      borderRadius: '999px',
                      border: `1px solid ${badgeBorder}`,
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {rep.status}
                  </span>
                </div>
                <div style={{ color: '#334139', fontSize: '0.72rem', marginBottom: '3px' }}>
                  {rep.village_name}, <b>{rep.district}</b>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64746b', fontSize: '0.68rem' }}>
                  <span>Date: {rep.incident_date}</span>
                  {rep.elephant_count > 0 && <span>Elephants: ~{rep.elephant_count}</span>}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '0.68rem', color: '#64746b' }}>
          Separate from 2010–2024 records
        </span>
        {isOfficial && <button
          onClick={onNavigateToAdmin}
          style={{ background: 'transparent', border: 'none', color: '#15803d', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px' }}
        >
          <span>Review Queue</span>
          <ExternalLink size={11} />
        </button>}
      </div>
    </div>
  );
}
