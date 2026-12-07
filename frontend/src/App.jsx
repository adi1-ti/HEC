import React, { useState, useEffect, Component } from 'react';
import Navbar from './components/Navbar';
import SafetyBanner from './components/SafetyBanner';
import OverviewDashboard from './pages/OverviewDashboard';
import HistoricalMapPage from './pages/HistoricalMapPage';
import TrendsPage from './pages/TrendsPage';
import ReportIncidentPage from './pages/ReportIncidentPage';
import AdminReviewPage from './pages/AdminReviewPage';
import ModelMethodPage from './pages/ModelMethodPage';
import AboutSafetyPage from './pages/AboutSafetyPage';
import AuthPage from './pages/AuthPage';
import MyReportsPage from './pages/MyReportsPage';
import { useAuth } from './context/AuthContext';
import { fetchSummary, fetchHistoricalIncidents, fetchCommunityReports } from './services/api';
import './App.css';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '32px 24px', maxWidth: '680px', margin: '40px auto', background: '#ffffff', border: '1px solid #fecaca', borderRadius: '12px', color: '#991b1b' }}>
          <h2 style={{ color: '#0f1f17', fontSize: '1.25rem', marginBottom: '10px' }}>Unable to render view</h2>
          <p style={{ fontSize: '0.85rem', marginBottom: '12px', color: '#334139' }}>An unexpected error occurred in this section:</p>
          <pre style={{ background: '#fef2f2', padding: '12px', borderRadius: '8px', fontSize: '0.78rem', color: '#b91c1c', overflow: 'auto' }}>
            {this.state.error?.message || String(this.state.error)}
          </pre>
          <button
            onClick={() => { this.setState({ hasError: false, error: null }); window.location.reload(); }}
            className="btn-primary"
            style={{ marginTop: '16px' }}
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const { isOfficial, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [summary, setSummary] = useState(null);
  const [historicalRecords, setHistoricalRecords] = useState([]);
  const [communityReports, setCommunityReports] = useState([]);
  const [apiError, setApiError] = useState(null);

  const loadAllData = async () => {
    try {
      setApiError(null);

      const [sumRes, histRes, commRes] = await Promise.all([
        fetchSummary().catch(err => {
          console.warn('Summary API error:', err);
          return null;
        }),
        fetchHistoricalIncidents({ limit: 500 }).catch(err => {
          console.warn('Historical incidents API error:', err);
          return { records: [] };
        }),
        isAuthenticated
          ? fetchCommunityReports().catch(err => {
              console.warn('Community reports API error:', err);
              return { reports: [] };
            })
          : Promise.resolve({ reports: [] })
      ]);

      if (!sumRes) {
        setApiError('Unable to reach the backend API on port 5000. Verify the Express server is running.');
      }
      if (sumRes) setSummary(sumRes);
      if (histRes && histRes.records) setHistoricalRecords(histRes.records);
      if (commRes && commRes.reports) setCommunityReports(commRes.reports);
    } catch (err) {
      console.error('App data load error:', err);
      setApiError('Unable to connect to the backend server on port 5000.');
    }
  };

  useEffect(() => {
    loadAllData();
  }, [isAuthenticated]);

  return (
    <div className="app-container">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      <SafetyBanner onNavigateToSafety={() => setActiveTab('about')} />

      {apiError && (
        <div style={{
          background: '#fef2f2',
          borderBottom: '1px solid #fecaca',
          color: '#b91c1c',
          padding: '8px 24px',
          fontSize: '0.8rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span>{apiError}</span>
          <button
            onClick={loadAllData}
            style={{
              background: '#dc2626',
              border: 'none',
              color: '#fff',
              padding: '4px 10px',
              borderRadius: '6px',
              fontSize: '0.72rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Retry
          </button>
        </div>
      )}

      <main style={{ flex: 1 }}>
        <ErrorBoundary>
          {activeTab === 'overview' && (
            <OverviewDashboard
              summary={summary}
              historicalRecords={historicalRecords}
              communityReports={communityReports}
              onNavigateTab={setActiveTab}
              onRefresh={loadAllData}
            />
          )}

          {activeTab === 'historical-map' && (
            <HistoricalMapPage />
          )}

          {activeTab === 'trends' && (
            <TrendsPage summary={summary} />
          )}

          {activeTab === 'report' && (
            <ReportIncidentPage onSuccessReport={loadAllData} />
          )}

          {activeTab === 'my-reports' && <MyReportsPage />}

          {activeTab === 'admin' && (isOfficial ? <AdminReviewPage onReportUpdated={loadAllData} /> : <AuthPage onNavigateTab={setActiveTab} />)}

          {activeTab === 'auth' && <AuthPage onNavigateTab={setActiveTab} />}

          {activeTab === 'model' && (
            <ModelMethodPage />
          )}

          {activeTab === 'about' && (
            <AboutSafetyPage />
          )}
        </ErrorBoundary>
      </main>

      <footer style={{
        background: '#ffffff',
        borderTop: '1px solid var(--border-light)',
        padding: '14px 24px',
        fontSize: '0.74rem',
        color: '#64746b',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '10px'
      }}>
        <div>
          <span>Assam Human–Elephant Conflict Monitoring &amp; Incident Mapping</span>
          <span style={{ margin: '0 8px' }}>·</span>
          <span>Historical Coverage: 2010–2024 (820 records)</span>
        </div>
        <div>
          <span>Monitoring &amp; Research Tool · Emergency Helpline: 112</span>
        </div>
      </footer>
    </div>
  );
}
