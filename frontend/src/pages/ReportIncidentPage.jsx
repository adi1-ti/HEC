import React, { useState, useEffect } from 'react';
import AssamMap from '../components/AssamMap';
import ElephantCountEstimator from '../components/ElephantCountEstimator';
import { submitCommunityReport } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  AlertTriangle,
  MapPin,
  Camera,
  Send,
  CheckCircle2,
  Navigation,
  LogIn
} from 'lucide-react';

const ASSAM_DISTRICTS = [
  'Baksa', 'Biswanath', 'Bongaigaon', 'Charaideo', 'Chirang',
  'Darrang', 'Dibrugarh', 'Goalpara', 'Golaghat', 'Hojai', 'Jorhat',
  'Kamrup', 'Kamrup_Rural', 'Karbi Anglong', 'Kokrajhar',
  'Lakhimpur', 'Majuli', 'Morigaon', 'Nagaon', 'Nalbari',
  'S_S_Mankachar', 'Sivasagar', 'Sonitpur', 'Tamulpur', 'Tinsukia',
  'Udalguri', 'Karimganj'
];

const INCIDENT_TYPES = [
  'Crop Raiding',
  'Property Damage',
  'Herd Sighting',
  'Human Injury',
  'Human Fatality',
  'Elephant Injury',
  'Elephant Fatality',
  'Infrastructure Damage',
  'Other'
];

export default function ReportIncidentPage({ onSuccessReport, onNavigateTab }) {
  const { supabaseConfigured, isAuthenticated, profile } = useAuth();
  const [formData, setFormData] = useState({
    incident_type: 'Crop Raiding',
    district: 'Goalpara',
    village_name: '',
    latitude: 26.05,
    longitude: 90.62,
    incident_date: new Date().toISOString().split('T')[0],
    approximate_time: 'Dusk (17:30 - 19:30)',
    elephant_count: '1',
    description: '',
    reporter_name: '',
    reporter_contact: ''
  });

  useEffect(() => {
    if (profile) {
      setFormData(prev => ({
        ...prev,
        reporter_name: prev.reporter_name || profile.full_name || '',
        district: profile.district && ASSAM_DISTRICTS.includes(profile.district) ? profile.district : prev.district
      }));
    }
  }, [profile]);

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [successReport, setSuccessReport] = useState(null);
  const [geoNotice, setGeoNotice] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleLocationSelect = (coords) => {
    setFormData(prev => ({
      ...prev,
      latitude: coords.lat,
      longitude: coords.lng
    }));
  };

  const handleBrowserGeolocation = () => {
    setGeoNotice({ type: 'info', text: 'Requesting device location...' });

    if (!navigator.geolocation) {
      setGeoNotice({ type: 'error', text: 'Geolocation is not supported by your browser.' });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = parseFloat(position.coords.latitude.toFixed(6));
        const lng = parseFloat(position.coords.longitude.toFixed(6));

        if (lat < 24.0 || lat > 28.5 || lng < 89.5 || lng > 96.5) {
          setGeoNotice({
            type: 'warning',
            text: `Detected location (${lat}, ${lng}) is outside Assam's bounds. Pin placed; please check before submitting.`
          });
        } else {
          setGeoNotice({
            type: 'success',
            text: `Location set: ${lat}°N, ${lng}°E`
          });
        }

        setFormData(prev => ({
          ...prev,
          latitude: lat,
          longitude: lng
        }));
      },
      (error) => {
        setGeoNotice({
          type: 'error',
          text: `Unable to read location (${error.message}). Click the map to place a pin manually.`
        });
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) {
      setImageFile(null);
      setImagePreview(null);
      return;
    }
    if (!file.type.startsWith('image/')) {
      alert('Please choose an image file.');
      e.target.value = '';
      return;
    }
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('File size exceeds 5 MB limit.');
        e.target.value = '';
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!formData.village_name.trim()) {
      setErrorMessage('Please enter a village name or nearby landmark.');
      return;
    }

    if (!formData.description.trim()) {
      setErrorMessage('Please describe what happened.');
      return;
    }
    if (!imageFile) {
      setErrorMessage('Please attach a photo to submit this report.');
      return;
    }

    setSubmitting(true);
    try {
      const data = new FormData();
      Object.entries(formData).forEach(([k, v]) => {
        data.append(k, v);
      });
      if (imageFile) {
        data.append('image', imageFile);
      }

      const res = await submitCommunityReport(data);
      if (res && res.success) {
        setSuccessReport(res.report);
        if (onSuccessReport) onSuccessReport();
      }
    } catch (err) {
      setErrorMessage(err.message || 'Submission failed. Please check your entries.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setSuccessReport(null);
    setFormData({
      incident_type: 'Crop Raiding',
      district: 'Goalpara',
      village_name: '',
      latitude: 26.05,
      longitude: 90.62,
      incident_date: new Date().toISOString().split('T')[0],
      approximate_time: 'Dusk (17:30 - 19:30)',
      elephant_count: '1',
      description: '',
      reporter_name: '',
      reporter_contact: ''
    });
    setImageFile(null);
    setImagePreview(null);
    setGeoNotice(null);
  };

  if (successReport) {
    return (
      <div style={{ maxWidth: '640px', margin: '36px auto', padding: '0 20px' }}>
        <div className="form-card" style={{ textAlign: 'center', borderColor: '#86efac' }}>
          <div style={{ display: 'inline-flex', padding: '14px', borderRadius: '50%', background: '#dcfce7', color: '#15803d', marginBottom: '14px' }}>
            <CheckCircle2 size={42} />
          </div>

          <h2 style={{ color: '#0f1f17', fontSize: '1.35rem', marginBottom: '8px' }}>
            Report Submitted (ID #{successReport.id})
          </h2>

          <div style={{
            background: '#fffbeb',
            border: '1px solid #fde68a',
            borderRadius: '8px',
            padding: '10px 14px',
            fontSize: '0.78rem',
            color: '#92400e',
            textAlign: 'left',
            margin: '14px 0',
            lineHeight: '1.45'
          }}>
            <strong>Reminder:</strong> Your report is saved as <strong>Under Review</strong> for monitoring records only. Submitting this form does <strong>not</strong> send an emergency alert. For immediate help, dial <strong>112</strong>.
          </div>

          <div style={{ background: '#f8faf9', border: '1px solid #e2e8e4', borderRadius: '8px', padding: '12px', textAlign: 'left', fontSize: '0.82rem', color: '#334139', marginBottom: '20px' }}>
            <div><strong>Type:</strong> {successReport.incident_type}</div>
            <div><strong>Location:</strong> {successReport.village_name}, {successReport.district}</div>
            <div><strong>Date &amp; Time:</strong> {successReport.incident_date} ({successReport.approximate_time})</div>
            <div><strong>Coordinates:</strong> {successReport.latitude}°N, {successReport.longitude}°E</div>
            <div><strong>Status:</strong> <span style={{ color: '#b45309', fontWeight: 600 }}>{successReport.status}</span></div>
          </div>

          <button
            onClick={handleResetForm}
            className="btn-primary"
            style={{ width: '100%' }}
          >
            Submit Another Report
          </button>
        </div>
      </div>
    );
  }

  if (supabaseConfigured && !isAuthenticated) {
    return (
      <div className="page-shell" style={{ maxWidth: '640px' }}>
        <div className="form-card" style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.2rem', color: '#0f1f17', marginBottom: '8px' }}>
            Sign In to Submit an Incident Report
          </h2>
          <p style={{ fontSize: '0.82rem', color: '#475569', lineHeight: '1.55', marginBottom: '18px' }}>
            Community members can register or sign in with their email to report human–elephant conflict incidents and track verification status.
          </p>
          <button
            onClick={() => onNavigateTab && onNavigateTab('auth')}
            className="btn-primary"
          >
            <LogIn size={15} />
            <span>Go to Sign In / Register</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '940px', margin: '20px auto', padding: '0 20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{
        background: '#fef2f2',
        border: '1px solid #fecaca',
        borderRadius: '10px',
        padding: '14px 18px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
        color: '#991b1b'
      }}>
        <AlertTriangle size={22} style={{ flexShrink: 0, marginTop: '2px', color: '#dc2626' }} />
        <div style={{ fontSize: '0.82rem', lineHeight: '1.5' }}>
          <strong style={{ color: '#7f1d1d', fontSize: '0.88rem' }}>Not an Emergency Alert Service</strong><br />
          Submitting this form records the incident for monitoring and verification. It does <strong>not</strong> dispatch forest squads or emergency responders. If elephants are nearby right now, call <strong>112</strong> or your local Forest Range Office.
        </div>
      </div>

      <div className="form-card">
        <div style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '12px', marginBottom: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <h2 style={{ fontSize: '1.2rem', color: '#0f1f17' }}>Report a Human–Elephant Incident</h2>
            <p style={{ fontSize: '0.78rem', color: '#64746b', marginTop: '2px' }}>
              New submissions are stored separately from the 2010–2024 historical dataset and queued for review.
            </p>
          </div>
          {isAuthenticated && profile && (
            <span style={{ fontSize: '0.72rem', background: '#ecfdf5', color: '#166534', border: '1px solid #bbf7d0', padding: '4px 10px', borderRadius: '999px', fontWeight: 600 }}>
              Signed in: {profile.full_name}
            </span>
          )}
        </div>

        {errorMessage && (
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '10px 14px', color: '#b91c1c', fontSize: '0.82rem', marginBottom: '16px' }}>
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="two-col-grid">
            <div className="form-group">
              <label className="form-label">Incident Type *</label>
              <select
                name="incident_type"
                value={formData.incident_type}
                onChange={handleInputChange}
                className="form-select"
              >
                {INCIDENT_TYPES.map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">District *</label>
              <select
                name="district"
                value={formData.district}
                onChange={handleInputChange}
                className="form-select"
              >
                {ASSAM_DISTRICTS.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Village Name / Landmark *</label>
            <input
              type="text"
              name="village_name"
              placeholder="e.g. Bhalukmari Gaon, near Forest Beat Pillar 4"
              value={formData.village_name}
              onChange={handleInputChange}
              className="form-input"
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">Date *</label>
              <input
                type="date"
                name="incident_date"
                value={formData.incident_date}
                onChange={handleInputChange}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Approximate Time</label>
              <select
                name="approximate_time"
                value={formData.approximate_time}
                onChange={handleInputChange}
                className="form-select"
              >
                <option value="Dawn (04:30 - 07:00)">Dawn (04:30 - 07:00)</option>
                <option value="Daytime (07:00 - 16:30)">Daytime (07:00 - 16:30)</option>
                <option value="Dusk (16:30 - 19:30)">Dusk (16:30 - 19:30)</option>
                <option value="Night (19:30 - 04:30)">Night (19:30 - 04:30)</option>
                <option value="Exact Time Unknown">Exact Time Unknown</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Elephant Count (if known)</label>
              <input
                type="number"
                name="elephant_count"
                min="0"
                max="100"
                value={formData.elephant_count}
                onChange={handleInputChange}
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group" style={{ marginTop: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', flexWrap: 'wrap', gap: '8px' }}>
              <label className="form-label">
                <MapPin size={14} color="#15803d" />
                Location on Map (Click to Place Pin) *
              </label>
              <button
                type="button"
                onClick={handleBrowserGeolocation}
                className="btn-secondary"
                style={{ padding: '4px 10px', fontSize: '0.74rem', gap: '5px' }}
              >
                <Navigation size={12} />
                <span>Use My Device Location</span>
              </button>
            </div>

            {geoNotice && (
              <div style={{
                fontSize: '0.76rem',
                padding: '7px 11px',
                borderRadius: '6px',
                marginBottom: '8px',
                background: geoNotice.type === 'error' ? '#fef2f2' : geoNotice.type === 'warning' ? '#fffbeb' : '#ecfdf5',
                color: geoNotice.type === 'error' ? '#b91c1c' : geoNotice.type === 'warning' ? '#92400e' : '#166534',
                border: `1px solid ${geoNotice.type === 'error' ? '#fecaca' : geoNotice.type === 'warning' ? '#fde68a' : '#bbf7d0'}`
              }}>
                {geoNotice.text}
              </div>
            )}

            <div style={{ height: '280px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-light)', marginBottom: '10px' }}>
              <AssamMap
                pickerMode={true}
                selectedLocation={{ lat: formData.latitude, lng: formData.longitude }}
                onLocationSelect={handleLocationSelect}
                height="280px"
              />
            </div>

            <div className="two-col-grid">
              <div>
                <label style={{ fontSize: '0.72rem', color: '#64746b', display: 'block', marginBottom: '3px' }}>Latitude (°N)</label>
                <input
                  type="number"
                  step="0.000001"
                  name="latitude"
                  value={formData.latitude}
                  onChange={handleInputChange}
                  className="form-input"
                  style={{ width: '100%' }}
                  required
                />
              </div>
              <div>
                <label style={{ fontSize: '0.72rem', color: '#64746b', display: 'block', marginBottom: '3px' }}>Longitude (°E)</label>
                <input
                  type="number"
                  step="0.000001"
                  name="longitude"
                  value={formData.longitude}
                  onChange={handleInputChange}
                  className="form-input"
                  style={{ width: '100%' }}
                  required
                />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea
              name="description"
              rows={4}
              placeholder="Describe what occurred (e.g. herd direction, crop/house damage, injuries)..."
              value={formData.description}
              onChange={handleInputChange}
              className="form-textarea"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <Camera size={14} />
              Photo Evidence * (required, max 5 MB)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              required
              style={{ fontSize: '0.82rem', color: '#334139' }}
            />
            {imagePreview && (
              <div style={{ marginTop: '8px' }}>
                <img
                  src={imagePreview}
                  alt="Report preview"
                  style={{ maxHeight: '140px', borderRadius: '8px', border: '1px solid var(--border-light)' }}
                />
              </div>
            )}
            <ElephantCountEstimator
              file={imageFile}
              onUseEstimate={(count) => setFormData(prev => ({ ...prev, elephant_count: String(count) }))}
            />
            <p style={{ marginTop: '5px', color: '#64746b', fontSize: '0.72rem' }}>
              A browser-based prototype will estimate the number of elephants. Confirm or edit the estimate below; it is not an official count.
            </p>
          </div>

          <div className="two-col-grid" style={{ borderTop: '1px solid var(--border-light)', paddingTop: '14px', marginTop: '14px' }}>
            <div className="form-group">
              <label className="form-label">Your Name / Role (Optional)</label>
              <input
                type="text"
                name="reporter_name"
                placeholder="e.g. Village resident / Volunteer"
                value={formData.reporter_name}
                onChange={handleInputChange}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Contact Phone (Optional)</label>
              <input
                type="text"
                name="reporter_contact"
                placeholder="For follow-up clarification if needed"
                value={formData.reporter_contact}
                onChange={handleInputChange}
                className="form-input"
              />
            </div>
          </div>

          <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary"
              style={{ minWidth: '190px' }}
            >
              {submitting ? (
                <span>Submitting...</span>
              ) : (
                <>
                  <Send size={15} />
                  <span>Submit Report</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
