import React, { useState, useEffect } from 'react';
import { fetchCommunityReports, updateReportStatus } from '../services/api';
import { CheckSquare, RefreshCw, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminReviewPage({ onReportUpdated }) {
  const { profile } = useAuth();
  const [reports, setReports] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const [reviewForm, setReviewForm] = useState({
    status: 'Verified',
    reviewed_by: '',
    review_notes: ''
  });
  const [updateMessage, setUpdateMessage] = useState(null);

  const loadReports = async () => {
    setLoading(true);
    try {
      const res = await fetchCommunityReports({ status: statusFilter });
      if (res && res.reports) {
        setReports(res.reports);
      }
    } catch (err) {
      console.error('Failed to load community reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, [statusFilter]);

  const handleOpenReview = (report) => {
    setSelectedReport(report);
    setReviewForm({
      status: report.status || 'Under Review',
      reviewed_by: report.reviewed_by || `${profile?.full_name || 'Forest Official'} (${profile?.division || 'Forest Official'})`,
      review_notes: report.review_notes || ''
    });
    setUpdateMessage(null);
  };

  const handleSaveReview = async (e) => {
    e.preventDefault();
    if (!selectedReport) return;

    setIsUpdating(true);
    setUpdateMessage(null);
    try {
      const res = await updateReportStatus(selectedReport.id, reviewForm);
      if (res && res.success) {
        setUpdateMessage({ type: 'success', text: `Report #${selectedReport.id} updated to ${reviewForm.status}.` });
        setSelectedReport(res.report);
        loadReports();
        if (onReportUpdated) onReportUpdated();
      }
    } catch (err) {
      setUpdateMessage({ type: 'error', text: err.message || 'Failed to update review status.' });
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="page-shell">
      <div className="ops-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckSquare size={20} color="#0369a1" />
              <h2 style={{ fontSize: '1.2rem', color: '#0f1f17', fontWeight: 700 }}>
                Administrator Report Review
              </h2>
            </div>
            <p style={{ fontSize: '0.82rem', color: '#64746b', marginTop: '4px' }}>
              Review community submissions, record field verification details, and update report status.
            </p>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: '#f8faf9',
            border: '1px solid #cbd5ce',
            padding: '6px 12px',
            borderRadius: '8px',
            fontSize: '0.74rem',
            color: '#334139'
          }}>
            <Lock size={13} color="#64746b" />
            <span>Historical records (2010–2024): <strong>Read-Only</strong></span>
          </div>
        </div>
      </div>

      <div style={{
        background: '#f0f9ff',
        border: '1px solid #bae6fd',
        borderRadius: '10px',
        padding: '12px 16px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '14px',
        fontSize: '0.76rem',
        color: '#334139'
      }}>
        <div>
          <strong style={{ color: '#b45309', textTransform: 'uppercase' }}>Under Review</strong>
          <p style={{ color: '#475569', marginTop: '2px' }}>
            Newly submitted reports awaiting location checks or corroboration with local contacts.
          </p>
        </div>
        <div>
          <strong style={{ color: '#0369a1', textTransform: 'uppercase' }}>Verified</strong>
          <p style={{ color: '#475569', marginTop: '2px' }}>
            Confirmed against field notes, local forest range staff, or Village Defense Party logs, with reviewer attribution.
          </p>
        </div>
        <div>
          <strong style={{ color: '#475569', textTransform: 'uppercase' }}>Closed</strong>
          <p style={{ color: '#475569', marginTop: '2px' }}>
            Completed or duplicate entries where no further review action is needed.
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selectedReport ? 'minmax(0, 1fr) 380px' : '1fr', gap: '16px', alignItems: 'start' }}>
        <div className="ops-card">
          <div className="ops-card-title" style={{ flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>Community Reports ({reports.length})</span>
              <button
                onClick={loadReports}
                className="btn-secondary"
                style={{ padding: '3px 7px', fontSize: '0.7rem', height: '26px' }}
                title="Refresh list"
              >
                <RefreshCw size={12} />
              </button>
            </div>

            <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
              {['All', 'Under Review', 'Needs More Information', 'Verified', 'Rejected', 'Closed'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  style={{
                    background: statusFilter === st ? '#0369a1' : '#f4f7f5',
                    color: statusFilter === st ? '#ffffff' : '#334139',
                    border: statusFilter === st ? '1px solid #0369a1' : '1px solid #e2e8e4',
                    padding: '4px 10px',
                    borderRadius: '6px',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="ops-table-container">
            <table className="ops-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Category</th>
                  <th>District / Village</th>
                  <th>Date</th>
                  <th>Elephants</th>
                  <th>Status</th>
                  <th>Reviewed By</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {reports.length === 0 ? (
                  <tr>
                    <td colSpan="8" style={{ textAlign: 'center', padding: '24px', color: '#64746b' }}>
                      {loading ? 'Loading reports...' : 'No community reports found.'}
                    </td>
                  </tr>
                ) : (
                  reports.map((r) => {
                    const isSelected = selectedReport?.id === r.id;
                    const statusColor = r.status === 'Verified' ? '#0369a1' : r.status === 'Under Review' ? '#b45309' : r.status === 'Rejected' ? '#b91c1c' : '#475569';
                    const statusBg = r.status === 'Verified' ? '#f0f9ff' : r.status === 'Under Review' ? '#fffbeb' : r.status === 'Rejected' ? '#fef2f2' : '#f1f5f9';

                    return (
                      <tr
                        key={r.id}
                        style={{ background: isSelected ? '#f0f9ff' : 'transparent' }}
                      >
                        <td style={{ fontFamily: 'var(--font-mono)', color: '#64746b' }}>#{r.id}</td>
                        <td style={{ fontWeight: 600, color: '#0f1f17' }}>{r.incident_type}</td>
                        <td>
                          <div>{r.village_name}</div>
                          <div style={{ fontSize: '0.72rem', color: '#15803d', fontWeight: 600 }}>{r.district}</div>
                        </td>
                        <td style={{ fontSize: '0.76rem' }}>
                          <div>{r.incident_date}</div>
                          <div style={{ fontSize: '0.7rem', color: '#64746b' }}>{r.approximate_time}</div>
                        </td>
                        <td style={{ fontFamily: 'var(--font-mono)' }}>
                          {r.elephant_count > 0 ? `~${r.elephant_count}` : 'Unknown'}
                        </td>
                        <td>
                          <span style={{
                            padding: '2px 8px',
                            borderRadius: '999px',
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            color: statusColor,
                            background: statusBg
                          }}>
                            {r.status}
                          </span>
                        </td>
                        <td style={{ fontSize: '0.74rem', color: '#334139' }}>
                          {r.reviewed_by || <span style={{ color: '#64746b', fontStyle: 'italic' }}>Pending</span>}
                        </td>
                        <td>
                          <button
                            onClick={() => handleOpenReview(r)}
                            className="btn-primary"
                            style={{ padding: '4px 10px', fontSize: '0.72rem' }}
                          >
                            Review
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {selectedReport && (
          <div className="ops-card" style={{ borderColor: '#7dd3fc' }}>
            <div className="ops-card-title">
              <span style={{ color: '#0369a1' }}>Review Report #{selectedReport.id}</span>
              <button
                onClick={() => setSelectedReport(null)}
                className="btn-secondary"
                style={{ padding: '3px 8px', fontSize: '0.7rem' }}
              >
                Close
              </button>
            </div>

            {updateMessage && (
              <div style={{
                fontSize: '0.76rem',
                padding: '8px 10px',
                borderRadius: '6px',
                marginBottom: '10px',
                background: updateMessage.type === 'error' ? '#fef2f2' : '#ecfdf5',
                color: updateMessage.type === 'error' ? '#b91c1c' : '#166534',
                border: `1px solid ${updateMessage.type === 'error' ? '#fecaca' : '#bbf7d0'}`
              }}>
                {updateMessage.text}
              </div>
            )}

            <div style={{ background: '#f8faf9', border: '1px solid #e2e8e4', padding: '12px', borderRadius: '8px', fontSize: '0.78rem', color: '#334139', marginBottom: '14px', lineHeight: '1.5' }}>
              <div><strong>Type:</strong> {selectedReport.incident_type}</div>
              <div><strong>District:</strong> {selectedReport.district}</div>
              <div><strong>Location:</strong> {selectedReport.village_name}</div>
              <div><strong>Coordinates:</strong> {selectedReport.latitude}°N, {selectedReport.longitude}°E</div>
              <div><strong>Date:</strong> {selectedReport.incident_date} ({selectedReport.approximate_time})</div>
              <div><strong>Reporter:</strong> {selectedReport.reporter_name} ({selectedReport.reporter_contact || 'Not provided'})</div>
              <div style={{ marginTop: '8px', borderTop: '1px solid #e2e8e4', paddingTop: '8px' }}>
                <strong>Description:</strong>
                <p style={{ color: '#475569', marginTop: '2px' }}>
                  "{selectedReport.description}"
                </p>
              </div>
              {selectedReport.image_url && (
                <div style={{ marginTop: '8px' }}>
                  <strong>Photo:</strong>
                  <img
                    src={selectedReport.image_signed_url || (selectedReport.image_url.startsWith('/') ? `http://localhost:5000${selectedReport.image_url}` : '')}
                    alt="Report attachment"
                    style={{ width: '100%', maxHeight: '140px', objectFit: 'cover', borderRadius: '6px', marginTop: '4px' }}
                  />
                </div>
              )}
            </div>

            <form onSubmit={handleSaveReview}>
              <div className="form-group">
                <label className="form-label">Status *</label>
                <select
                  value={reviewForm.status}
                  onChange={(e) => setReviewForm(prev => ({ ...prev, status: e.target.value }))}
                  className="form-select"
                >
                  <option value="Under Review">Under Review</option>
                  <option value="Needs More Information">Needs More Information</option>
                  <option value="Verified">Verified</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Reviewer Name &amp; Role *</label>
                <input
                  type="text"
                  value={reviewForm.reviewed_by}
                  onChange={(e) => setReviewForm(prev => ({ ...prev, reviewed_by: e.target.value }))}
                  className="form-input"
                  readOnly
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Review Notes *</label>
                <textarea
                  rows={3}
                  placeholder="Enter verification basis or field notes..."
                  value={reviewForm.review_notes}
                  onChange={(e) => setReviewForm(prev => ({ ...prev, review_notes: e.target.value }))}
                  className="form-textarea"
                  minLength={reviewForm.status === 'Rejected' || reviewForm.status === 'Needs More Information' ? 8 : undefined}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isUpdating}
                className="btn-primary"
                style={{ width: '100%' }}
              >
                {isUpdating ? 'Saving...' : 'Save Review Decision'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
