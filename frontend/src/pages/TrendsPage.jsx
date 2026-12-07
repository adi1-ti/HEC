import React, { useState } from 'react';
import TrendsCharts from '../components/TrendsCharts';
import { TrendingUp, Calendar, AlertCircle } from 'lucide-react';

export default function TrendsPage({ summary }) {
  const [districtFilter, setDistrictFilter] = useState('');
  const dataset = summary?.historical_dataset || {};
  const districts = dataset?.district_incidents || [];
  const sources = dataset?.top_data_sources || [];

  const filteredDistricts = districts.filter(d =>
    d.district.toLowerCase().includes(districtFilter.toLowerCase())
  );

  return (
    <div className="page-shell">
      <div className="ops-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TrendingUp size={20} color="#15803d" />
              <h2 style={{ fontSize: '1.2rem', color: '#0f1f17', fontWeight: 700 }}>
                Historical Trends &amp; Seasonal Patterns (2010–2024)
              </h2>
            </div>
            <p style={{ fontSize: '0.82rem', color: '#64746b', marginTop: '4px' }}>
              Aggregated metrics from 820 documented human–elephant conflict records across 27 Assam districts.
            </p>
          </div>
          <div style={{
            background: '#dcfce7',
            border: '1px solid #bbf7d0',
            padding: '6px 12px',
            borderRadius: '8px',
            fontSize: '0.75rem',
            fontWeight: 600,
            color: '#166534',
            fontFamily: 'var(--font-mono)'
          }}>
            2010–2024 · 27 Districts · 499 Villages
          </div>
        </div>
      </div>

      <TrendsCharts summary={summary} />

      <div className="two-col-grid">
        <div className="ops-card">
          <div className="ops-card-title">
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Calendar size={15} color="#b45309" />
              Harvest &amp; Monsoon Seasonality
            </span>
            <span style={{ color: '#b45309', fontSize: '0.68rem', fontWeight: 700 }}>SEASONAL PEAK</span>
          </div>
          <p style={{ fontSize: '0.8rem', color: '#334139', lineHeight: '1.5', marginBottom: '10px' }}>
            Conflict counts concentrate around two recurring periods in the Assam agricultural calendar:
          </p>
          <ul style={{ fontSize: '0.78rem', color: '#334139', paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li>
              <strong style={{ color: '#92400e' }}>Post-Monsoon &amp; Early Winter (Sep–Dec):</strong> Accounts for the sharpest monthly peaks — December (155), October (140), and September (126) — coinciding with maturing Sali paddy crops.
            </li>
            <li>
              <strong style={{ color: '#166534' }}>Monsoon Months (Jun–Sep):</strong> 264 records (32.2% of the dataset). Seasonal flooding pushes herds from low-lying grasslands toward higher village edges and tea estates.
            </li>
          </ul>
        </div>

        <div className="ops-card">
          <div className="ops-card-title">
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <AlertCircle size={15} color="#b91c1c" />
              Recorded Impact Summary
            </span>
            <span style={{ color: '#b91c1c', fontSize: '0.68rem', fontWeight: 700 }}>820 RECORDS</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
            <div style={{ background: '#fffbeb', padding: '10px', borderRadius: '8px', border: '1px solid #fde68a' }}>
              <div style={{ fontSize: '0.7rem', color: '#92400e', textTransform: 'uppercase', fontWeight: 600 }}>Crop Damage</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#b45309', fontFamily: 'var(--font-mono)' }}>807 (98.4%)</div>
              <div style={{ fontSize: '0.7rem', color: '#78350f' }}>Of recorded events</div>
            </div>
            <div style={{ background: '#fff7ed', padding: '10px', borderRadius: '8px', border: '1px solid #fed7aa' }}>
              <div style={{ fontSize: '0.7rem', color: '#9a3412', textTransform: 'uppercase', fontWeight: 600 }}>Property Damage</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#c2410c', fontFamily: 'var(--font-mono)' }}>780 (95.1%)</div>
              <div style={{ fontSize: '0.7rem', color: '#7c2d12' }}>Houses, kitchens &amp; fences</div>
            </div>
          </div>
          <p style={{ fontSize: '0.78rem', color: '#334139', lineHeight: '1.45' }}>
            Casualties in the 2010–2024 corpus include <strong style={{ color: '#b91c1c' }}>162 human deaths</strong>, <strong style={{ color: '#b91c1c' }}>511 human injuries</strong>, <strong style={{ color: '#0369a1' }}>95 elephant deaths</strong>, and <strong style={{ color: '#0369a1' }}>29 elephant injuries</strong>.
          </p>
        </div>
      </div>

      <div className="ops-card">
        <div className="ops-card-title">
          <span>All 27 Districts (2010–2024 Totals)</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              type="text"
              placeholder="Search district..."
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="form-input"
              style={{ padding: '4px 10px', fontSize: '0.74rem', width: '160px', height: '28px' }}
            />
            <span style={{ fontSize: '0.7rem', color: '#166534', background: '#dcfce7', padding: '2px 8px', borderRadius: '999px' }}>
              820 Total
            </span>
          </div>
        </div>

        <div className="ops-table-container" style={{ maxHeight: '340px' }}>
          <table className="ops-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>District</th>
                <th>Recorded Incidents</th>
                <th>Share (%)</th>
                <th>Frequency Group</th>
                <th>Geographic Context</th>
              </tr>
            </thead>
            <tbody>
              {filteredDistricts.map((d, idx) => {
                let tier = 'Lower Count';
                let tierColor = '#475569';
                let tierBg = '#f1f5f9';

                if (d.count >= 80) {
                  tier = 'Highest Count';
                  tierColor = '#b91c1c';
                  tierBg = '#fef2f2';
                } else if (d.count >= 30) {
                  tier = 'Elevated';
                  tierColor = '#b45309';
                  tierBg = '#fffbeb';
                }

                return (
                  <tr key={d.district}>
                    <td style={{ fontFamily: 'var(--font-mono)', color: '#64746b' }}>#{idx + 1}</td>
                    <td style={{ fontWeight: 600, color: '#0f1f17' }}>{d.district}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#15803d' }}>{d.count}</td>
                    <td>{d.percentage}%</td>
                    <td>
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: '999px',
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        color: tierColor,
                        background: tierBg
                      }}>
                        {tier}
                      </span>
                    </td>
                    <td style={{ color: '#64746b', fontSize: '0.74rem' }}>
                      {['Tinsukia', 'Dibrugarh'].includes(d.district) && 'Upper Assam tea estates & Digboi forest corridors'}
                      {['Udalguri', 'Baksa', 'Chirang', 'Kokrajhar'].includes(d.district) && 'BTR / Bhutan foothill corridor'}
                      {['Kamrup', 'Goalpara'].includes(d.district) && 'South bank & Meghalaya border routes'}
                      {['Golaghat', 'Sonitpur', 'Nagaon'].includes(d.district) && 'Kaziranga–Karbi Anglong landscape'}
                      {['Karimganj', 'S_S_Mankachar'].includes(d.district) && 'Southern & western border fringes'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="ops-card">
        <div className="ops-card-title">
          <span>Documented Source Categories</span>
          <span style={{ fontSize: '0.7rem', color: '#64746b' }}>270 Unique Citations</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '10px' }}>
          {sources.map((src, i) => (
            <div key={i} style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border-light)', borderRadius: '8px', padding: '12px' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#0f1f17', marginBottom: '4px' }}>
                {src.source}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.72rem', color: '#64746b' }}>Entries:</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#15803d' }}>{src.count}</span>
              </div>
            </div>
          ))}
        </div>
        <p style={{ fontSize: '0.74rem', color: '#64746b', marginTop: '12px' }}>
          Note: Recorded figures represent events documented in surveys and regional reporting, not every unrecorded conflict event across the state.
        </p>
      </div>
    </div>
  );
}
