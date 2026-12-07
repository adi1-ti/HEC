import React, { useState } from 'react';
import { Search, MapPin } from 'lucide-react';

export default function DistrictBars({ districts = [], onSelectDistrict, selectedDistrict }) {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = districts.filter(d =>
    d.district.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const maxVal = districts.length > 0 ? districts[0].count : 1;

  return (
    <div className="ops-card">
      <div className="ops-card-title">
        <span>District Breakdown</span>
        <span style={{ fontSize: '0.68rem', color: '#166534', background: '#dcfce7', padding: '2px 7px', borderRadius: '999px', border: '1px solid #bbf7d0' }}>
          {districts.length || 27} Districts
        </span>
      </div>

      <div style={{ position: 'relative', marginBottom: '10px' }}>
        <Search size={13} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#64746b' }} />
        <input
          type="text"
          placeholder="Filter district..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="form-input"
          style={{
            width: '100%',
            padding: '6px 10px 6px 30px',
            fontSize: '0.76rem'
          }}
        />
      </div>

      <div className="district-bars-list">
        {filtered.map((item) => {
          const isSelected = selectedDistrict === item.district;
          const pct = Math.round((item.count / maxVal) * 100);

          return (
            <div
              key={item.district}
              onClick={() => onSelectDistrict && onSelectDistrict(isSelected ? 'All' : item.district)}
              style={{
                cursor: 'pointer',
                padding: '5px 7px',
                borderRadius: '7px',
                background: isSelected ? '#ecfdf5' : 'transparent',
                border: isSelected ? '1px solid #86efac' : '1px solid transparent',
                transition: 'all 0.15s ease'
              }}
            >
              <div className="district-bar-head">
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: isSelected ? 600 : 500, color: isSelected ? '#166534' : '#0f1f17' }}>
                  <MapPin size={11} color={isSelected ? '#15803d' : '#64746b'} />
                  {item.district}
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: '#334139' }}>
                  {item.count} <span style={{ color: '#64746b', fontSize: '0.68rem', fontWeight: 400 }}>({item.percentage}%)</span>
                </span>
              </div>
              <div className="district-bar-bg" style={{ marginTop: '4px' }}>
                <div
                  className="district-bar-fill"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ fontSize: '0.68rem', color: '#64746b', marginTop: '10px', textAlign: 'right' }}>
        Historical totals across 820 records (2010–2024)
      </div>
    </div>
  );
}
