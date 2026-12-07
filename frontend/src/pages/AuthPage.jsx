import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogIn, UserPlus, ShieldCheck, User, AlertCircle, CheckCircle2, LogOut } from 'lucide-react';

const ASSAM_DISTRICTS = [
  'Baksa', 'Biswanath', 'Bongaigaon', 'Charaideo', 'Chirang',
  'Darrang', 'Dibrugarh', 'Goalpara', 'Golaghat', 'Hojai', 'Jorhat',
  'Kamrup', 'Kamrup_Rural', 'Karbi Anglong', 'Kokrajhar',
  'Lakhimpur', 'Majuli', 'Morigaon', 'Nagaon', 'Nalbari',
  'S_S_Mankachar', 'Sivasagar', 'Sonitpur', 'Tamulpur', 'Tinsukia',
  'Udalguri', 'Karimganj'
];

export default function AuthPage({ onNavigateTab }) {
  const {
    supabaseConfigured,
    isAuthenticated,
    profile,
    isOfficial,
    signIn,
    signUp,
    signOut
  } = useAuth();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [district, setDistrict] = useState('Goalpara');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      if (mode === 'login') {
        await signIn(email.trim(), password);
        setSuccessMsg('Signed in successfully.');
      } else {
        if (!fullName.trim()) {
          throw new Error('Please enter your full name.');
        }
        const res = await signUp({
          email: email.trim(),
          password,
          fullName: fullName.trim(),
          district
        });

        if (res?.session) {
          setSuccessMsg('Account created and signed in.');
        } else {
          setSuccessMsg('Registration submitted. Check your email inbox to confirm your account before signing in.');
          setMode('login');
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (isAuthenticated && profile) {
    return (
      <div className="page-shell" style={{ maxWidth: '720px' }}>
        <div className="form-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                background: isOfficial ? '#f0f9ff' : '#dcfce7',
                color: isOfficial ? '#0369a1' : '#15803d',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {isOfficial ? <ShieldCheck size={24} /> : <User size={24} />}
              </div>
              <div>
                <h2 style={{ fontSize: '1.15rem', color: '#0f1f17' }}>{profile.full_name}</h2>
                <div style={{ fontSize: '0.8rem', color: '#64746b' }}>{profile.email}</div>
              </div>
            </div>

            <span style={{
              padding: '4px 10px',
              borderRadius: '999px',
              fontSize: '0.74rem',
              fontWeight: 700,
              background: isOfficial ? '#f0f9ff' : '#dcfce7',
              color: isOfficial ? '#0369a1' : '#166534',
              border: `1px solid ${isOfficial ? '#bae6fd' : '#bbf7d0'}`
            }}>
              {isOfficial ? 'Forest Official / Admin' : 'Public Reporter'}
            </span>
          </div>

          <div style={{ background: '#f8faf9', border: '1px solid #e2e8e4', borderRadius: '8px', padding: '14px', fontSize: '0.82rem', color: '#334139', marginBottom: '18px' }}>
            {isOfficial ? (
              <div>
                Your account has <strong>Forest Official / Administrator</strong> privileges{profile.division ? ` (${profile.division})` : ''}. You can submit incident reports and review or verify community reports in the Admin Review queue.
              </div>
            ) : (
              <div>
                Your account is active as a <strong>Public Reporter</strong>{profile.district ? ` (${profile.district})` : ''}. You can submit new human–elephant conflict reports and track verification status on the dashboard.
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button onClick={() => onNavigateTab('report')} className="btn-primary">
              Go to Report Incident
            </button>
            {isOfficial && (
              <button
                onClick={() => onNavigateTab('admin')}
                className="btn-secondary"
                style={{ borderColor: '#7dd3fc', color: '#0369a1', background: '#f0f9ff' }}
              >
                Open Admin Review
              </button>
            )}
            <button onClick={signOut} className="btn-secondary" style={{ marginLeft: 'auto' }}>
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell" style={{ maxWidth: '920px' }}>
      {!supabaseConfigured && (
        <div style={{
          background: '#fffbeb',
          border: '1px solid #fde68a',
          borderRadius: '10px',
          padding: '14px 18px',
          fontSize: '0.8rem',
          color: '#92400e',
          lineHeight: '1.5'
        }}>
          <strong style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
            <AlertCircle size={16} />
            Supabase Auth Not Connected Yet
          </strong>
          Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to <code>frontend/.env</code>, add <code>SUPABASE_URL</code> and <code>SUPABASE_ANON_KEY</code> (or <code>SUPABASE_SERVICE_ROLE_KEY</code>) to <code>backend/.env</code>, and run <code>backend/supabase_schema.sql</code> in Supabase SQL Editor to activate login and role verification.
        </div>
      )}

      <div className="two-col-grid" style={{ alignItems: 'start' }}>
        <div className="form-card" style={{ margin: 0 }}>
          <div style={{ display: 'flex', gap: '6px', background: '#edf2ee', padding: '4px', borderRadius: '8px', marginBottom: '18px' }}>
            <button
              type="button"
              onClick={() => { setMode('login'); setErrorMsg(null); setSuccessMsg(null); }}
              className={`nav-tab-btn ${mode === 'login' ? 'active' : ''}`}
              style={{ flex: 1, justifyContent: 'center' }}
            >
              <LogIn size={15} />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setErrorMsg(null); setSuccessMsg(null); }}
              className={`nav-tab-btn ${mode === 'register' ? 'active' : ''}`}
              style={{ flex: 1, justifyContent: 'center' }}
            >
              <UserPlus size={15} />
              <span>Register</span>
            </button>
          </div>

          <h2 style={{ fontSize: '1.15rem', color: '#0f1f17', marginBottom: '4px' }}>
            {mode === 'login' ? 'Sign in to Assam HEC Monitor' : 'Create a Reporter Account'}
          </h2>
          <p style={{ fontSize: '0.78rem', color: '#64746b', marginBottom: '16px' }}>
            {mode === 'login'
              ? 'Use your registered email for community reporting or Forest Official verification.'
              : 'Public members can register below to submit and track conflict reports.'}
          </p>

          {errorMsg && (
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '9px 12px', color: '#b91c1c', fontSize: '0.78rem', marginBottom: '14px' }}>
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div style={{ background: '#ecfdf5', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '9px 12px', color: '#166534', fontSize: '0.78rem', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <CheckCircle2 size={15} />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Biren Rabha"
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Home District</label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="form-select"
                  >
                    {ASSAM_DISTRICTS.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </>
            )}

            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password *</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                minLength={6}
                className="form-input"
                required
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !supabaseConfigured}
              className="btn-primary"
              style={{ width: '100%' }}
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create Public Account'}
            </button>
          </form>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="ops-card">
            <div className="ops-card-title">
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#15803d' }}>
                <User size={16} />
                Public / Community Account
              </span>
              <span style={{ fontSize: '0.68rem', background: '#dcfce7', color: '#166534', padding: '2px 8px', borderRadius: '999px' }}>
                Self-Registration
              </span>
            </div>
            <p style={{ fontSize: '0.78rem', color: '#334139', lineHeight: '1.5' }}>
              Village residents, farmers, tea-estate workers, and volunteers can register directly to submit crop damage, property damage, or herd sighting reports with map coordinates and photos.
            </p>
          </div>

          <div className="ops-card" style={{ borderColor: '#bae6fd' }}>
            <div className="ops-card-title">
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#0369a1' }}>
                <ShieldCheck size={16} />
                Forest Official / Admin Account
              </span>
              <span style={{ fontSize: '0.68rem', background: '#f0f9ff', color: '#0369a1', padding: '2px 8px', borderRadius: '999px' }}>
                Role-Protected
              </span>
            </div>
            <p style={{ fontSize: '0.78rem', color: '#334139', lineHeight: '1.5', marginBottom: '8px' }}>
              Only verified Forest Officials and Administrators can mark reports as <strong>Under Review</strong>, <strong>Verified</strong>, or <strong>Closed</strong> in the Admin Review queue.
            </p>
            <div style={{ background: '#f8faf9', border: '1px solid #e2e8e4', borderRadius: '6px', padding: '9px 11px', fontSize: '0.73rem', color: '#475569' }}>
              To prevent unauthorized self-promotion, new accounts start as Public Reporters. Promote an official account in Supabase by running:
              <pre style={{ marginTop: '5px', fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: '#0f1f17', whiteSpace: 'pre-wrap' }}>
                UPDATE public.profiles SET role = &apos;official&apos; WHERE email = &apos;official@domain.com&apos;;
              </pre>
              or by listing the email in <code>ADMIN_EMAILS</code> inside <code>backend/.env</code>.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
