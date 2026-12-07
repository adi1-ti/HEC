import React, { useState, useEffect } from 'react';
import { fetchModelStatus, requestModelPrediction } from '../services/api';
import { BrainCircuit, AlertTriangle, HelpCircle, Cpu } from 'lucide-react';

export default function ModelMethodPage() {
  const [modelInfo, setModelInfo] = useState(null);
  const [testPayload, setTestPayload] = useState({
    district: 'Udalguri',
    year: 2025,
    previous_year_incidents: 12
  });
  const [testResult, setTestResult] = useState(null);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    fetchModelStatus()
      .then(res => setModelInfo(res))
      .catch(err => console.error(err));
  }, []);

  const handleTestPrediction = async (e) => {
    e.preventDefault();
    setTesting(true);
    setTestResult(null);
    try {
      const res = await requestModelPrediction(testPayload);
      setTestResult(res);
    } catch (err) {
      setTestResult({ error: err.message });
    } finally {
      setTesting(false);
    }
  };

  const benchmarks = modelInfo?.notebook_research_experiment?.evaluation_metrics || [
    { name: "Previous-Year Baseline", mae: 3.75, rmse: 5.16, r2: -0.95 },
    { name: "Random Forest Regressor (200 trees)", mae: 4.06, rmse: 4.885, r2: -0.748 },
    { name: "Decision Tree Regressor (max_depth=5)", mae: 4.112, rmse: 5.311, r2: -1.066 },
    { name: "Linear Regression", mae: 4.434, rmse: 5.314, r2: -1.069 }
  ];

  const featureImportances = modelInfo?.notebook_research_experiment?.feature_importance_rf || [
    { feature: "Previous_Year_Incidents", importance: 0.4823 },
    { feature: "Inc_Year", importance: 0.1969 },
    { feature: "District_Goalpara", importance: 0.1028 },
    { feature: "District_Tinsukia", importance: 0.0588 },
    { feature: "District_Udalguri", importance: 0.0426 },
    { feature: "District_Kokrajhar", importance: 0.0221 },
    { feature: "District_Sivasagar", importance: 0.0206 }
  ];

  return (
    <div className="page-shell">
      <div className="ops-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BrainCircuit size={22} color="#b45309" />
              <h2 style={{ fontSize: '1.25rem', color: '#0f1f17', fontWeight: 700 }}>
                Model &amp; Method Evaluation
              </h2>
            </div>
            <p style={{ fontSize: '0.82rem', color: '#64746b', marginTop: '4px' }}>
              Summary of the district-year regression experiments from <code>Project.ipynb</code> (101 consecutive district-year rows; 2013–2023 train, 2024 holdout test with 16 records).
            </p>
          </div>

          <div className="model-badge" style={{ padding: '6px 12px', fontSize: '0.74rem' }}>
            <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#d97706' }} />
            Model integration pending
          </div>
        </div>
      </div>

      <div style={{
        background: '#fef2f2',
        border: '1px solid #fecaca',
        borderRadius: '10px',
        padding: '14px 18px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px'
      }}>
        <AlertTriangle size={22} color="#dc2626" style={{ flexShrink: 0, marginTop: '2px' }} />
        <div style={{ fontSize: '0.8rem', lineHeight: '1.5', color: '#991b1b' }}>
          <strong style={{ color: '#7f1d1d', fontSize: '0.88rem' }}>Experimental Model Unavailable</strong><br />
          All tested models scored negative R² on the 2024 holdout (Random Forest R² = -0.748, MAE = 4.06), performing worse on MAE than simply carrying over the previous year&apos;s count (MAE = 3.75). No model predictions, risk scores, or alerts are shown until a validated model artifact is connected.
        </div>
      </div>

      <div className="two-col-grid">
        <div className="ops-card">
          <div className="ops-card-title">
            <span>2024 Holdout Test Results (n = 16)</span>
            <span style={{ fontSize: '0.68rem', color: '#64746b' }}>Train: 2013–2023 (n = 85)</span>
          </div>

          <div className="ops-table-container">
            <table className="ops-table">
              <thead>
                <tr>
                  <th>Model</th>
                  <th>MAE</th>
                  <th>RMSE</th>
                  <th>R²</th>
                </tr>
              </thead>
              <tbody>
                {benchmarks.map((b, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600, color: '#0f1f17' }}>{b.name}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', color: b.mae < 4.0 ? '#15803d' : '#0f1f17', fontWeight: b.mae < 4.0 ? 700 : 400 }}>
                      {b.mae}
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{b.rmse}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', color: '#b91c1c', fontWeight: 700 }}>
                      {b.r2}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: '10px', fontSize: '0.76rem', color: '#475569', lineHeight: '1.45' }}>
            The previous-year baseline (MAE 3.75) outperformed Random Forest (4.06), Decision Tree (4.112), and Linear Regression (4.434).
          </div>
        </div>

        <div className="ops-card">
          <div className="ops-card-title">
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <HelpCircle size={15} color="#0369a1" />
              Why R² Is Negative
            </span>
            <span style={{ color: '#0369a1', fontSize: '0.68rem' }}>LIMITATIONS</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.78rem', color: '#334139', lineHeight: '1.5' }}>
            <p>
              An R² below zero means the model&apos;s errors on the 2024 test set are larger than predicting the simple mean of the test values.
            </p>
            <div style={{ background: '#f8faf9', padding: '8px 10px', borderRadius: '6px', fontFamily: 'var(--font-mono)', color: '#0f1f17', fontSize: '0.76rem', border: '1px solid #e2e8e4' }}>
              R² = 1 − (SS_residuals / SS_total)
            </div>
            <p style={{ color: '#475569' }}>
              District-level annual totals using only <code>District</code>, <code>Inc_Year</code>, and <code>Previous_Year_Incidents</code> omit local drivers such as monsoon flood levels, forest corridor blockages, and seasonal paddy timing, and only 16 district-year rows were available for 2024 testing.
            </p>
          </div>
        </div>
      </div>

      <div className="ops-card">
        <div className="ops-card-title">
          <span>Random Forest Feature Importances</span>
          <span style={{ fontSize: '0.7rem', color: '#64746b' }}>Notebook Output</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
          {featureImportances.map((f, idx) => (
            <div key={idx} style={{ background: 'var(--bg-subtle)', padding: '9px 11px', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', marginBottom: '5px' }}>
                <span style={{ color: '#0f1f17', fontWeight: 600 }}>{f.feature}</span>
                <span style={{ color: '#15803d', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{(f.importance * 100).toFixed(1)}%</span>
              </div>
              <div style={{ height: '5px', background: '#e2e8e4', borderRadius: '999px', overflow: 'hidden' }}>
                <div style={{ width: `${f.importance * 100}%`, height: '100%', background: '#15803d', borderRadius: '999px' }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="ops-card">
        <div className="ops-card-title">
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#0f1f17' }}>
            <Cpu size={16} color="#15803d" />
            Future Prediction Endpoint Contract
          </span>
          <span style={{ fontSize: '0.7rem', color: '#64746b', fontFamily: 'var(--font-mono)' }}>POST /api/model/predict</span>
        </div>

        <p style={{ fontSize: '0.8rem', color: '#334139', marginBottom: '12px' }}>
          Once a validated model service is deployed and configured via <code>MODEL_SERVICE_URL</code>, this endpoint will serve inference responses. Until then, it returns HTTP <strong>503</strong>.
        </p>

        <div className="two-col-grid">
          <form onSubmit={handleTestPrediction} style={{ background: '#f8faf9', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8e4' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#0f1f17', marginBottom: '10px' }}>
              Check Endpoint Response
            </div>

            <div className="form-group" style={{ marginBottom: '10px' }}>
              <label className="form-label" style={{ fontSize: '0.72rem' }}>District</label>
              <input
                type="text"
                value={testPayload.district}
                onChange={(e) => setTestPayload(p => ({ ...p, district: e.target.value }))}
                className="form-input"
                style={{ padding: '6px 9px', fontSize: '0.78rem' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
              <div>
                <label style={{ fontSize: '0.72rem', color: '#64746b', display: 'block', marginBottom: '3px' }}>Year</label>
                <input
                  type="number"
                  value={testPayload.year}
                  onChange={(e) => setTestPayload(p => ({ ...p, year: parseInt(e.target.value, 10) || 2025 }))}
                  className="form-input"
                  style={{ padding: '6px 9px', fontSize: '0.78rem', width: '100%' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.72rem', color: '#64746b', display: 'block', marginBottom: '3px' }}>Previous Year Count</label>
                <input
                  type="number"
                  value={testPayload.previous_year_incidents}
                  onChange={(e) => setTestPayload(p => ({ ...p, previous_year_incidents: parseInt(e.target.value, 10) || 0 }))}
                  className="form-input"
                  style={{ padding: '6px 9px', fontSize: '0.78rem', width: '100%' }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={testing}
              className="btn-primary"
              style={{ width: '100%', fontSize: '0.78rem', padding: '8px 12px' }}
            >
              {testing ? 'Checking...' : 'Test POST /api/model/predict'}
            </button>
          </form>

          <div style={{ background: '#f8faf9', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8e4', display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: '0.74rem', fontWeight: 600, color: '#64746b', marginBottom: '6px' }}>
              Response JSON
            </div>
            <pre style={{
              flex: 1,
              fontFamily: 'var(--font-mono)',
              fontSize: '0.72rem',
              color: testResult ? (testResult.success ? '#15803d' : '#b91c1c') : '#64746b',
              overflow: 'auto',
              maxHeight: '200px',
              whiteSpace: 'pre-wrap'
            }}>
              {testResult
                ? JSON.stringify(testResult, null, 2)
                : 'Click "Test POST /api/model/predict" to view the current 503 status response.'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
