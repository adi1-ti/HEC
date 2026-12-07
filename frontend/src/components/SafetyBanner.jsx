import React from 'react';
import { AlertTriangle, ArrowRight } from 'lucide-react';

export default function SafetyBanner({ onNavigateToSafety }) {
  return (
    <div className="disclaimer-banner">
      <div className="disclaimer-content">
        <AlertTriangle size={16} style={{ flexShrink: 0, color: '#b45309' }} />
        <div>
          <strong>Monitoring &amp; Research Tool Only:</strong> Not an emergency dispatch or early-warning service. If an elephant herd is near your home or road right now, call <strong>112</strong> or contact your local Forest Range Office.
        </div>
      </div>
      <button
        onClick={onNavigateToSafety}
        className="disclaimer-btn"
        style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
      >
        <span>Safety &amp; Forest Contacts</span>
        <ArrowRight size={12} />
      </button>
    </div>
  );
}
