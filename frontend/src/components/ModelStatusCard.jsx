import React from 'react';
import { AlertOctagon, ArrowRight } from 'lucide-react';

export default function ModelStatusCard({ onNavigateToModel }) {
  return (
    <div className="ops-card">
      <div className="ops-card-title">
        <span>Forecasting Model Status</span>
        <span className="model-badge">
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#d97706' }} />
          Pending
        </span>
      </div>

      <div className="model-status-box">
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '6px' }}>
          <AlertOctagon size={15} color="#b45309" />
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#92400e' }}>
            Model integration pending
          </span>
        </div>
        <p style={{ fontSize: '0.74rem', color: '#334139', lineHeight: '1.45', marginBottom: '10px' }}>
          No trained model artifact is connected. In the 2024 holdout test (16 records), tested models scored negative R² and did not beat the prior-year baseline.
        </p>

        <div style={{ background: '#ffffff', padding: '8px 10px', borderRadius: '6px', border: '1px solid #e2e8e4', fontSize: '0.71rem', color: '#334139', marginBottom: '10px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Random Forest MAE (2024 test):</span>
            <b style={{ fontFamily: 'var(--font-mono)' }}>4.06</b>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '3px' }}>
            <span>Random Forest R² (2024 test):</span>
            <b style={{ color: '#b91c1c', fontFamily: 'var(--font-mono)' }}>-0.748</b>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '3px' }}>
            <span>Previous-Year Baseline MAE:</span>
            <b style={{ color: '#15803d', fontFamily: 'var(--font-mono)' }}>3.75</b>
          </div>
        </div>

        <button
          onClick={onNavigateToModel}
          className="btn-secondary"
          style={{ width: '100%', justifyContent: 'center', fontSize: '0.75rem', padding: '7px 10px' }}
        >
          <span>View Model &amp; Method Notes</span>
          <ArrowRight size={12} />
        </button>
      </div>
    </div>
  );
}
