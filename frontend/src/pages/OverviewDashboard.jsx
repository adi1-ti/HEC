import React, { useState } from 'react';
import AssamMap from '../components/AssamMap';
import MetricCards from '../components/MetricCards';
import DistrictBars from '../components/DistrictBars';
import ModelStatusCard from '../components/ModelStatusCard';
import QuickReportsPanel from '../components/QuickReportsPanel';
import TrendsCharts from '../components/TrendsCharts';
import { Filter } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function OverviewDashboard({
  summary,
  historicalRecords = [],
  communityReports = [],
  onNavigateTab
}) {
  const { isOfficial } = useAuth();
  const [selectedDistrict, setSelectedDistrict] = useState('All');
  const [showHistorical, setShowHistorical] = useState(true);
  const [showCommunity, setShowCommunity] = useState(true);
  const [selectedIncident, setSelectedIncident] = useState(null);

  const districts = summary?.historical_dataset?.district_incidents || [];

  const filteredHistorical = selectedDistrict === 'All'
    ? historicalRecords
    : historicalRecords.filter(r => r.district === selectedDistrict);

  const filteredCommunity = selectedDistrict === 'All'
    ? communityReports
    : communityReports.filter(r => r.district === selectedDistrict);
  const mapCommunity = isOfficial ? filteredCommunity : filteredCommunity.map(report => ({
    ...report,
    latitude: Number(Number(report.latitude).toFixed(2)),
    longitude: Number(Number(report.longitude).toFixed(2)),
    reporter_name: 'Community member',
    reporter_contact: null,
    reporter_email: null,
    description: ''
  }));

  return (
    <div className="page-shell">
      <MetricCards summary={summary} />

      <div className="overview-main-grid">
        <div className="map-workspace-pane">
          <div className="map-container-box">
            <div className="map-control-overlay">
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#15803d', fontSize: '0.75rem', fontWeight: 700 }}>
                <Filter size={13} />
                <span>FILTER:</span>
              </div>

              <select
                className="map-select-filter"
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
              >
                <option value="All">All Assam Districts ({districts.length || 27})</option>
                {districts.map(d => (
                  <option key={d.district} value={d.district}>
                    {d.district} ({d.count})
                  </option>
                ))}
              </select>

              <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.74rem', color: '#334139', cursor: 'pointer', marginLeft: '4px' }}>
                <input
                  type="checkbox"
                  checked={showHistorical}
                  onChange={(e) => setShowHistorical(e.target.checked)}
                  style={{ accentColor: '#15803d' }}
                />
                <span>Historical Sample ({filteredHistorical.length})</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.74rem', color: '#334139', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={showCommunity}
                  onChange={(e) => setShowCommunity(e.target.checked)}
                  style={{ accentColor: '#d97706' }}
                />
                <span>Community ({filteredCommunity.length})</span>
              </label>

              {selectedDistrict !== 'All' && (
                <button
                  onClick={() => setSelectedDistrict('All')}
                  style={{
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    color: '#b91c1c',
                    borderRadius: '6px',
                    padding: '3px 8px',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Reset
                </button>
              )}
            </div>

            <AssamMap
              historicalRecords={filteredHistorical}
              communityReports={mapCommunity}
              showHistorical={showHistorical}
              showCommunity={showCommunity}
              height="100%"
              onSelectIncident={(inc) => setSelectedIncident(inc)}
            />
          </div>

          {selectedIncident && (
            <div className="ops-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
              <div>
                <span style={{
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  color: selectedIncident.is_sample_record ? '#166534' : '#b45309',
                  background: selectedIncident.is_sample_record ? '#dcfce7' : '#fffbeb',
                  padding: '2px 8px',
                  borderRadius: '999px',
                  border: selectedIncident.is_sample_record ? '1px solid #bbf7d0' : '1px solid #fde68a'
                }}>
                  {selectedIncident.is_sample_record ? 'Historical Sample Record' : `Community Report · ${selectedIncident.status}`}
                </span>
                <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f1f17', marginTop: '5px' }}>
                  {selectedIncident.village_name || 'Locality'}, {selectedIncident.district}
                </div>
                <div style={{ fontSize: '0.76rem', color: '#64746b', marginTop: '2px' }}>
                  {selectedIncident.latitude?.toFixed(4)}°N, {selectedIncident.longitude?.toFixed(4)}°E
                  {selectedIncident.inc_year && ` · Year: ${selectedIncident.inc_year}`}
                  {selectedIncident.incident_date && ` · Date: ${selectedIncident.incident_date}`}
                  {selectedIncident.description && ` · "${selectedIncident.description}"`}
                </div>
              </div>
              <button
                onClick={() => setSelectedIncident(null)}
                className="btn-secondary"
                style={{ fontSize: '0.74rem', padding: '5px 10px' }}
              >
                Close
              </button>
            </div>
          )}
        </div>

        <div className="ops-sidebar">
          <DistrictBars
            districts={districts}
            selectedDistrict={selectedDistrict}
            onSelectDistrict={(dist) => setSelectedDistrict(dist)}
          />

          <ModelStatusCard
            onNavigateToModel={() => onNavigateTab('model')}
          />

          <QuickReportsPanel
            reports={communityReports}
            onNavigateToReport={() => onNavigateTab('report')}
            onNavigateToAdmin={() => onNavigateTab('admin')}
          />
        </div>
      </div>

      <div style={{ marginTop: '4px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', color: '#334139', letterSpacing: '0.04em' }}>
            Historical Patterns (2010–2024)
          </span>
          <button
            onClick={() => onNavigateTab('trends')}
            style={{ background: 'transparent', border: 'none', color: '#15803d', fontSize: '0.78rem', cursor: 'pointer', fontWeight: 600 }}
          >
            View Detailed Trends →
          </button>
        </div>
        <TrendsCharts summary={summary} />
      </div>
    </div>
  );
}
