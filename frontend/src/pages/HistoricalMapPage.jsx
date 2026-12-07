import React, { useState, useEffect } from 'react';
import AssamMap from '../components/AssamMap';
import { fetchHistoricalIncidents } from '../services/api';
import { Search, RotateCcw, Info } from 'lucide-react';

const ASSAM_DISTRICTS = [
  'Baksa', 'Biswanath', 'Bongaigaon', 'Charaideo', 'Chirang',
  'Darrang', 'Dibrugarh', 'Goalpara', 'Golaghat', 'Hojai', 'Jorhat',
  'Kamrup', 'Kamrup_Rural', 'Karbi Anglong', 'Kokrajhar',
  'Lakhimpur', 'Majuli', 'Morigaon', 'Nagaon', 'Nalbari',
  'S_S_Mankachar', 'Sivasagar', 'Sonitpur', 'Tamulpur', 'Tinsukia',
  'Udalguri', 'Karimganj'
];

export default function HistoricalMapPage() {
  const [district, setDistrict] = useState('All');
  const [year, setYear] = useState('All');
  const [season, setSeason] = useState('All');
  const [impactType, setImpactType] = useState('All');
  const [search, setSearch] = useState('');
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetchHistoricalIncidents({
        district,
        year,
        season,
        impact_type: impactType,
        search
      });
      if (res && res.records) {
        setRecords(res.records);
      }
    } catch (err) {
      console.error('Failed to load historical incidents:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [district, year, season, impactType]);

  const handleReset = () => {
    setDistrict('All');
    setYear('All');
    setSeason('All');
    setImpactType('All');
    setSearch('');
  };

  return (
    <div className="page-shell">
      <div style={{
        background: '#ecfdf5',
        border: '1px solid #bbf7d0',
        borderRadius: '10px',
        padding: '12px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '10px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Info size={20} color="#15803d" style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f1f17' }}>
              Historical Conflict Map (2010–2024)
            </div>
            <div style={{ fontSize: '0.76rem', color: '#334139' }}>
              Markers show past recorded conflict coordinates for research. <strong>Historical locations do not indicate active elephant presence or current danger zones.</strong>
            </div>
          </div>
        </div>
        <div style={{
          background: '#ffffff',
          padding: '4px 10px',
          borderRadius: '6px',
          border: '1px solid #bbf7d0',
          fontSize: '0.75rem',
          fontWeight: 600,
          color: '#166534',
          fontFamily: 'var(--font-mono)'
        }}>
          {records.length} Sample Points
        </div>
      </div>

      <div className="ops-card" style={{ padding: '14px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'flex-end' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '0.68rem', textTransform: 'uppercase', color: '#64746b', fontWeight: 600 }}>
              District
            </label>
            <select
              className="map-select-filter"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              style={{ minWidth: '140px' }}
            >
              <option value="All">All Districts</option>
              {ASSAM_DISTRICTS.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '0.68rem', textTransform: 'uppercase', color: '#64746b', fontWeight: 600 }}>
              Year
            </label>
            <select
              className="map-select-filter"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              style={{ minWidth: '95px' }}
            >
              <option value="All">All Years</option>
              {[2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014, 2013, 2012, 2011, 2010].map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '0.68rem', textTransform: 'uppercase', color: '#64746b', fontWeight: 600 }}>
              Season
            </label>
            <select
              className="map-select-filter"
              value={season}
              onChange={(e) => setSeason(e.target.value)}
              style={{ minWidth: '130px' }}
            >
              <option value="All">All Seasons</option>
              <option value="Monsoon">Monsoon (Jun–Sep)</option>
              <option value="Winter">Winter (Dec–Feb)</option>
              <option value="Post-Monsoon">Post-Monsoon (Oct–Nov)</option>
              <option value="Pre-Monsoon">Pre-Monsoon (Mar–May)</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '0.68rem', textTransform: 'uppercase', color: '#64746b', fontWeight: 600 }}>
              Impact Type
            </label>
            <select
              className="map-select-filter"
              value={impactType}
              onChange={(e) => setImpactType(e.target.value)}
              style={{ minWidth: '155px' }}
            >
              <option value="All">All Impacts</option>
              <option value="human_fatalities">Human Fatalities (&gt;0)</option>
              <option value="human_injuries">Human Injuries (&gt;0)</option>
              <option value="animal_fatalities">Elephant Deaths (&gt;0)</option>
              <option value="crop_damage">Crop Damage</option>
              <option value="property_damage">Property Damage</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '170px' }}>
            <label style={{ fontSize: '0.68rem', textTransform: 'uppercase', color: '#64746b', fontWeight: 600 }}>
              Search Village or Source
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                placeholder="e.g. Margherita, Behali, Digboi..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadData()}
                className="form-input"
                style={{ padding: '5px 8px 5px 28px', fontSize: '0.76rem', width: '100%', height: '31px' }}
              />
              <Search size={13} style={{ position: 'absolute', left: '9px', top: '50%', transform: 'translateY(-50%)', color: '#64746b' }} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              onClick={loadData}
              className="btn-primary"
              style={{ padding: '6px 14px', fontSize: '0.76rem', height: '31px' }}
            >
              Apply
            </button>
            <button
              onClick={handleReset}
              className="btn-secondary"
              style={{ padding: '6px 10px', fontSize: '0.76rem', height: '31px' }}
              title="Reset filters"
            >
              <RotateCcw size={13} />
            </button>
          </div>
        </div>
      </div>

      <div className="map-container-box" style={{ height: '540px' }}>
        <AssamMap
          historicalRecords={records}
          communityReports={[]}
          showHistorical={true}
          showCommunity={false}
          height="540px"
          onSelectIncident={(inc) => setSelectedIncident(inc)}
        />
      </div>

      <div className="ops-card">
        <div className="ops-card-title">
          <span>Filtered Sample Records ({records.length})</span>
          <span style={{ fontSize: '0.7rem', color: '#64746b', fontWeight: 500, textTransform: 'none' }}>
            Summary totals cover all 820 records; table shows verified sample coordinates pending the full Excel file.
          </span>
        </div>

        <div className="ops-table-container" style={{ maxHeight: '340px' }}>
          <table className="ops-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>District</th>
                <th>Village / Area</th>
                <th>Coordinates</th>
                <th>Date / Season</th>
                <th>Human Impact</th>
                <th>Elephant Impact</th>
                <th>Crop / Property</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '24px', color: '#64746b' }}>
                    {loading ? 'Loading records...' : 'No historical sample records match these filters.'}
                  </td>
                </tr>
              ) : (
                records.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => setSelectedIncident(r)}
                    style={{
                      cursor: 'pointer',
                      background: selectedIncident?.id === r.id ? '#ecfdf5' : 'transparent'
                    }}
                  >
                    <td style={{ fontFamily: 'var(--font-mono)', color: '#64746b' }}>#{r.id}</td>
                    <td style={{ fontWeight: 600, color: '#15803d' }}>{r.district}</td>
                    <td>{r.village_name || 'Locality'}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: '#334139' }}>
                      {r.latitude.toFixed(4)}°N, {r.longitude.toFixed(4)}°E
                    </td>
                    <td>
                      {r.inc_mon} {r.inc_year} <span style={{ color: '#64746b', fontSize: '0.7rem' }}>({r.season})</span>
                    </td>
                    <td>
                      <span style={{ color: r.human_death > 0 ? '#b91c1c' : '#64746b', fontWeight: r.human_death > 0 ? 700 : 400 }}>
                        {r.human_death} death
                      </span>
                      {', '}
                      <span style={{ color: r.human_injury > 0 ? '#b45309' : '#64746b' }}>
                        {r.human_injury} inj
                      </span>
                    </td>
                    <td>
                      <span style={{ color: r.animal_death > 0 ? '#0369a1' : '#64746b' }}>
                        {r.animal_death} death
                      </span>
                      {', '}
                      <span style={{ color: '#64746b' }}>{r.animal_injury} inj</span>
                    </td>
                    <td>
                      <span style={{ color: r.crop_damage > 0 ? '#b45309' : '#64746b' }}>
                        Crop: {r.crop_damage ? 'Yes' : 'No'}
                      </span>
                      {' · '}
                      <span style={{ color: r.property_damage > 0 ? '#b45309' : '#64746b' }}>
                        Prop: {r.property_damage ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.72rem', color: '#64746b', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {r.data_source}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
