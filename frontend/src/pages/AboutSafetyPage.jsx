import React from 'react';
import {
  ShieldAlert,
  PhoneCall,
  Compass,
  FileText,
  CheckCircle2,
  XCircle
} from 'lucide-react';

export default function AboutSafetyPage() {
  const forestDivisions = [
    { name: 'Goalpara Forest Division', location: 'Goalpara', phone: '03663-240030 / 112', context: 'Southern bank corridors bordering Garo Hills' },
    { name: 'Udalguri Forest Division', location: 'Udalguri (BTR)', phone: '03711-224424 / 112', context: 'Bhutan foothills and Dhansiri range' },
    { name: 'Digboi Forest Division', location: 'Digboi (Tinsukia)', phone: '03751-264433 / 112', context: 'Upper Assam corridors, tea estates & oilfields' },
    { name: 'Kamrup East & West Divisions', location: 'Guwahati & Rani', phone: '0361-2544254 / 112', context: 'Rani reserve forest and Deepor Beel fringe' },
    { name: 'Sonitpur West Division', location: 'Tezpur', phone: '03712-220078 / 112', context: 'Nameri and Charduar buffer areas' },
    { name: 'Eastern Assam Wildlife Division', location: 'Bokakhat (Golaghat)', phone: '03776-268095 / 112', context: 'Kaziranga–Karbi Anglong crossings' }
  ];

  return (
    <div className="page-shell" style={{ maxWidth: '1100px' }}>
      <div className="ops-card" style={{ borderColor: '#fecaca' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
          <div style={{ padding: '10px', borderRadius: '10px', background: '#fef2f2', color: '#dc2626', flexShrink: 0 }}>
            <ShieldAlert size={26} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.2rem', color: '#0f1f17', fontWeight: 700 }}>
              About This Platform
            </h2>
            <p style={{ fontSize: '0.84rem', color: '#334139', lineHeight: '1.55', marginTop: '6px' }}>
              Assam HEC Monitor is a research and incident-mapping tool for reviewing historical human–elephant conflict patterns (2010–2024) across Assam&apos;s districts and logging new community reports for review.
            </p>
            <div style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '8px',
              padding: '10px 14px',
              fontSize: '0.78rem',
              color: '#991b1b',
              marginTop: '10px'
            }}>
              <strong>Not an Official Warning Service:</strong> This website does not dispatch forest personnel or issue emergency alerts. In an active emergency, dial <strong>112</strong> or contact your local Forest Range Office directly.
            </div>
          </div>
        </div>
      </div>

      <div className="ops-card">
        <div className="ops-card-title">
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Compass size={16} color="#15803d" />
            Practical Safety Guidance
          </span>
          <span style={{ color: '#15803d', fontSize: '0.7rem' }}>FIELD SAFETY</span>
        </div>

        <p style={{ fontSize: '0.8rem', color: '#334139', marginBottom: '14px', lineHeight: '1.5' }}>
          General precautionary practices when living or travelling near elephant corridors and forest-fringe villages:
        </p>

        <div className="two-col-grid">
          <div style={{ background: '#ecfdf5', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#166534', fontWeight: 700, fontSize: '0.84rem', marginBottom: '10px' }}>
              <CheckCircle2 size={16} />
              <span>Recommended Practices</span>
            </div>
            <ul style={{ fontSize: '0.78rem', color: '#1e3a2f', display: 'flex', flexDirection: 'column', gap: '8px', paddingLeft: '18px' }}>
              <li><strong>Keep Distance (100m+):</strong> Give herds and solitary bulls space to move without blocking their path.</li>
              <li><strong>Travel in Groups at Dusk &amp; Dawn:</strong> Carry torches along forest fringes and tea estate paths so animals are not surprised at close range.</li>
              <li><strong>Aim Lights at the Ground:</strong> Light your path without shining bright beams directly into an elephant&apos;s eyes.</li>
              <li><strong>Secure Stored Grain &amp; Brews:</strong> Keep harvested paddy and fermented beverages in sealed rooms away from outer walls.</li>
              <li><strong>Leave an Escape Path:</strong> Never surround a herd; keep a clear route open toward nearby forest cover.</li>
            </ul>
          </div>

          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#b91c1c', fontWeight: 700, fontSize: '0.84rem', marginBottom: '10px' }}>
              <XCircle size={16} />
              <span>Actions to Avoid</span>
            </div>
            <ul style={{ fontSize: '0.78rem', color: '#450a0a', display: 'flex', flexDirection: 'column', gap: '8px', paddingLeft: '18px' }}>
              <li><strong>Do Not Throw Firecrackers or Stones:</strong> Loud bursts can provoke defensive charges into crowds.</li>
              <li><strong>Never Stand Between a Mother and Calf:</strong> Females with young calves react rapidly to perceived threats.</li>
              <li><strong>Avoid Unauthorized Electric Fencing:</strong> Live power-line fencing is illegal and fatal to both elephants and people.</li>
              <li><strong>Do Not Approach for Photos:</strong> Moving closer removes safe reaction distance if an elephant turns.</li>
              <li><strong>Avoid Solitary Bulls:</strong> Lone males, especially during musth, can be unpredictable.</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="ops-card">
        <div className="ops-card-title">
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <FileText size={16} color="#0369a1" />
            Data Sources &amp; Limitations
          </span>
          <span style={{ fontSize: '0.7rem', color: '#64746b' }}>2010–2024 Corpus</span>
        </div>

        <div style={{ fontSize: '0.8rem', color: '#334139', lineHeight: '1.55', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <p>
            Historical summaries on this site come from the analysis notebook <code>Project.ipynb</code>, covering <strong>820 recorded events from 2010 through 2024</strong> across 27 districts and 499 villages in Assam.
          </p>

          <div style={{ background: '#f8faf9', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8e4' }}>
            <strong style={{ color: '#0f1f17', fontSize: '0.82rem' }}>Sources Documented in the Dataset:</strong>
            <ul style={{ paddingLeft: '20px', marginTop: '6px', color: '#475569', fontSize: '0.76rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <li><strong>Primary Data:</strong> 276 records</li>
              <li><strong>Digboi Forest Division Corridor Study:</strong> 40 records</li>
              <li><strong>Regional News Archives:</strong> Sentinel Assam, The Telegraph India, EastMojo, Pratidin Time, Northeast Now, and Economic Times</li>
            </ul>
          </div>

          <div style={{ background: '#fffbeb', borderLeft: '3px solid #d97706', padding: '10px 14px', borderRadius: '6px' }}>
            <strong style={{ color: '#92400e' }}>Sample Coordinates &amp; Completeness Note:</strong>
            <p style={{ color: '#78350f', marginTop: '3px', fontSize: '0.76rem' }}>
              The underlying <code>Project Dataset.xlsx</code> file (820 rows) was referenced in the notebook but not supplied here. Charts and totals reflect the exact 820-record outputs printed in the notebook, while map pins currently display 35 verified sample locations extracted from the notebook pages. Recorded numbers reflect documented events and may undercount incidents in remote areas.
            </p>
          </div>
        </div>
      </div>

      <div className="ops-card">
        <div className="ops-card-title">
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <PhoneCall size={16} color="#15803d" />
            Assam Forest Division Reference Contacts
          </span>
          <span style={{ fontSize: '0.7rem', color: '#15803d' }}>EMERGENCY: 112</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '10px' }}>
          {forestDivisions.map((fd, i) => (
            <div key={i} style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border-light)', borderRadius: '8px', padding: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px', gap: '8px' }}>
                <span style={{ fontWeight: 700, color: '#0f1f17', fontSize: '0.84rem' }}>{fd.name}</span>
                <span style={{ fontSize: '0.68rem', fontWeight: 600, color: '#166534', background: '#dcfce7', padding: '2px 7px', borderRadius: '999px', whiteSpace: 'nowrap' }}>
                  {fd.location}
                </span>
              </div>
              <div style={{ fontSize: '0.76rem', color: '#b45309', fontFamily: 'var(--font-mono)', fontWeight: 600, marginBottom: '4px' }}>
                {fd.phone}
              </div>
              <div style={{ fontSize: '0.74rem', color: '#64746b' }}>
                {fd.context}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
