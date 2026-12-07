import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Map,
  BarChart3,
  PlusCircle,
  CheckSquare,
  BrainCircuit,
  Info,
  Clock,
  Radio,
  LogIn,
  LogOut,
  ShieldCheck,
  User,
  ClipboardList
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ activeTab, setActiveTab }) {
  const [timeStr, setTimeStr] = useState('');
  const { isAuthenticated, profile, isOfficial, signOut, loading } = useAuth();

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        }) + ' · ' + now.toLocaleTimeString('en-IN', { hour12: false }) + ' IST'
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { id: 'overview', label: 'Overview', icon: Map },
    { id: 'historical-map', label: 'Historical Map', icon: Radio },
    { id: 'trends', label: 'Trends & Insights', icon: BarChart3 },
    { id: 'report', label: 'Report Incident', icon: PlusCircle },
    ...(isAuthenticated ? [{ id: 'my-reports', label: 'My Reports', icon: ClipboardList }] : []),
    ...(isOfficial ? [{ id: 'admin', label: 'Admin Review', icon: CheckSquare }] : []),
    { id: 'model', label: 'Model & Method', icon: BrainCircuit },
    { id: 'about', label: 'About & Safety', icon: Info },
  ];

  return (
    <header className="ops-header">
      <div className="brand-section">
        <div className="brand-icon">
          <ShieldAlert size={20} />
        </div>
        <div>
          <div className="brand-title">
            <span>Assam HEC Monitor</span>
            <span className="brand-pill">2010–2024</span>
          </div>
          <div className="brand-sub">Human–Elephant Conflict Tracking &amp; Field Records</div>
        </div>
      </div>

      <nav className="nav-tabs" aria-label="Primary navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`nav-tab-btn ${isActive ? 'active' : ''}`}
            >
              <Icon size={15} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <div className="header-status-area">
          <div className="live-time-display">
            <Clock size={12} style={{ display: 'inline', marginRight: '5px', verticalAlign: '-1px' }} />
            {timeStr || 'Loading...'}
          </div>
        </div>

        {loading ? null : isAuthenticated && profile ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              onClick={() => setActiveTab('auth')}
              className="btn-secondary"
              style={{
                padding: '5px 10px',
                fontSize: '0.75rem',
                background: isOfficial ? '#f0f9ff' : '#ecfdf5',
                borderColor: isOfficial ? '#bae6fd' : '#bbf7d0',
                color: isOfficial ? '#0369a1' : '#166534'
              }}
            >
              {isOfficial ? <ShieldCheck size={14} /> : <User size={14} />}
              <span>{profile.full_name}</span>
              <span style={{ fontSize: '0.66rem', opacity: 0.8 }}>
                ({isOfficial ? 'Official' : 'Public'})
              </span>
            </button>
            <button
              onClick={signOut}
              className="btn-secondary"
              style={{ padding: '5px 8px', fontSize: '0.74rem' }}
              title="Sign Out"
            >
              <LogOut size={13} />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setActiveTab('auth')}
            className={`btn-primary`}
            style={{ padding: '6px 12px', fontSize: '0.76rem' }}
          >
            <LogIn size={14} />
            <span>Sign In / Register</span>
          </button>
        )}
      </div>
    </header>
  );
}
