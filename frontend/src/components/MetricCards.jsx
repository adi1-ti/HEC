import React from 'react';
import { Database, AlertCircle, HeartHandshake, Home, ClipboardList } from 'lucide-react';

export default function MetricCards({ summary }) {
  const dataset = summary?.historical_dataset || {};
  const impacts = dataset?.impact_totals || {};
  const community = summary?.community_reports || {};

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
      <div className="stat-metric-pill" style={{ borderTop: '3px solid #15803d' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#15803d', marginBottom: '6px' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Historical Dataset</span>
          <Database size={16} />
        </div>
        <div className="stat-metric-val">
          {(dataset.documented_total_records || 820).toLocaleString()}
        </div>
        <div className="stat-metric-label">
          Recorded events (2010–2024)
        </div>
        <div style={{ fontSize: '0.68rem', color: '#15803d', marginTop: '4px', fontWeight: 500 }}>
          {dataset.sample_records_in_db || 35} sample coordinates on map
        </div>
      </div>

      <div className="stat-metric-pill" style={{ borderTop: '3px solid #b91c1c' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#b91c1c', marginBottom: '6px' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Human Impact</span>
          <AlertCircle size={16} />
        </div>
        <div className="stat-metric-val" style={{ color: '#991b1b' }}>
          {impacts.human_death ?? 162} <span style={{ fontSize: '0.85rem', color: '#64746b', fontWeight: 500 }}>deaths</span>
        </div>
        <div className="stat-metric-label">
          {impacts.human_injury ?? 511} human injuries (2010–2024)
        </div>
        <div style={{ fontSize: '0.68rem', color: '#64746b', marginTop: '4px' }}>
          Historical dataset totals
        </div>
      </div>

      <div className="stat-metric-pill" style={{ borderTop: '3px solid #0369a1' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#0369a1', marginBottom: '6px' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Elephant Impact</span>
          <HeartHandshake size={16} />
        </div>
        <div className="stat-metric-val" style={{ color: '#075985' }}>
          {impacts.animal_death ?? 95} <span style={{ fontSize: '0.85rem', color: '#64746b', fontWeight: 500 }}>deaths</span>
        </div>
        <div className="stat-metric-label">
          {impacts.animal_injury ?? 29} elephant injuries recorded
        </div>
        <div style={{ fontSize: '0.68rem', color: '#64746b', marginTop: '4px' }}>
          2010–2024 historical records
        </div>
      </div>

      <div className="stat-metric-pill" style={{ borderTop: '3px solid #b45309' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#b45309', marginBottom: '6px' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Crop &amp; Property</span>
          <Home size={16} />
        </div>
        <div className="stat-metric-val" style={{ color: '#92400e' }}>
          {impacts.crop_damage ?? 807} <span style={{ fontSize: '0.85rem', color: '#64746b', fontWeight: 500 }}>crop</span>
        </div>
        <div className="stat-metric-label">
          {impacts.property_damage ?? 780} property damage records
        </div>
        <div style={{ fontSize: '0.68rem', color: '#64746b', marginTop: '4px' }}>
          Highest during Oct–Dec harvest
        </div>
      </div>

      <div className="stat-metric-pill" style={{ borderTop: '3px solid #475569' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#334155', marginBottom: '6px' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.03em' }}>Community Reports</span>
          <ClipboardList size={16} />
        </div>
        <div className="stat-metric-val">
          {community?.total || 0} <span style={{ fontSize: '0.85rem', color: '#64746b', fontWeight: 500 }}>submitted</span>
        </div>
        <div className="stat-metric-label">
          {community?.under_review || 0} under review · {community?.verified || 0} verified
        </div>
        <div style={{ fontSize: '0.68rem', color: '#64746b', marginTop: '4px' }}>
          Stored separately from 2010–2024 data
        </div>
      </div>
    </div>
  );
}
