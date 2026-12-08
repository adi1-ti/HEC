const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { getDb, queryAll, queryOne, executeRun } = require('../db');
const { optionalAuth, requireAuth, requireOfficial } = require('../middleware/auth');
const { isSupabaseAuthConfigured, isSupabaseReportsDbConfigured, createTokenClient } = require('../supabaseClient');

function getRequestSupabase(req) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
  return token ? createTokenClient(token) : null;
}

// Set up Multer for optional incident image uploads
const localDiskStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, '..', '..', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `report-${uniqueSuffix}${ext}`);
  }
});

const upload = multer({
  storage: isSupabaseReportsDbConfigured() ? multer.memoryStorage() : localDiskStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp|gif/;
    const extname = allowed.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowed.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Only image files (JPEG, PNG, WebP) are allowed'));
  }
});

const ASSAM_DISTRICTS = [
  'Baksa', 'Biswanath', 'Bongaigaon', 'Charaideo', 'Chirang',
  'Darrang', 'Dibrugarh', 'Goalpara', 'Golaghat', 'Hojai', 'Jorhat',
  'Kamrup', 'Kamrup_Rural', 'Karbi Anglong', 'Kokrajhar',
  'Lakhimpur', 'Majuli', 'Morigaon', 'Nagaon', 'Nalbari',
  'S_S_Mankachar', 'Sivasagar', 'Sonitpur', 'Tamulpur', 'Tinsukia',
  'Udalguri', 'Karimganj'
];

const VALID_INCIDENT_TYPES = [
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

const VALID_STATUSES = ['Under Review', 'Needs More Information', 'Verified', 'Rejected', 'Closed'];
const EVIDENCE_BUCKET = 'hec-report-evidence';

// GET /api/reports
router.get('/reports', optionalAuth, async (req, res) => {
  try {
    if (isSupabaseAuthConfigured() && !req.user) {
      return res.status(401).json({ success: false, error: 'Sign in to view your reports.' });
    }
    const { status, district, incident_type, search } = req.query;

    if (isSupabaseReportsDbConfigured()) {
      const supabase = getRequestSupabase(req);
      if (!supabase) return res.status(401).json({ success: false, error: 'Sign in to view reports.' });
      let query = supabase
        .from('community_reports')
        .select('*')
        .order('created_at', { ascending: false });

      if (req.query.mine === 'true') query = query.eq('reporter_user_id', req.user.id);

      if (req.user?.role !== 'official' && req.user?.role !== 'admin') {
        query = query.eq('reporter_user_id', req.user.id);
      }

      if (status && status !== 'All') query = query.eq('status', status);
      if (district && district !== 'All') query = query.eq('district', district);
      if (incident_type && incident_type !== 'All') query = query.eq('incident_type', incident_type);
      if (search) {
        query = query.or(`village_name.ilike.%${search}%,description.ilike.%${search}%,reporter_name.ilike.%${search}%`);
      }

      const { data, error } = await query;
      if (error) throw error;

      if (data.length) {
        const ids = data.map(r => r.id);
        const { data: events, error: historyError } = await supabase.from('report_status_history').select('*').in('report_id', ids).order('created_at');
        if (!historyError) {
          const grouped = new Map();
          for (const event of events || []) grouped.set(event.report_id, [...(grouped.get(event.report_id) || []), event]);
          for (const report of data) report.status_history = grouped.get(report.id) || [];
        }
        for (const report of data) {
          if (report.image_url && !report.image_url.startsWith('/')) {
            const { data: signed } = await supabase.storage.from(EVIDENCE_BUCKET).createSignedUrl(report.image_url, 1800);
            report.image_signed_url = signed?.signedUrl || null;
          }
        }
      }

      return res.json({
        success: true,
        storage: 'supabase',
        count: data.length,
        reports: data
      });
    }

    const db = await getDb();
    let sql = 'SELECT * FROM community_reports WHERE 1=1';
    const params = [];

    if ((isSupabaseAuthConfigured() && req.user?.role !== 'official' && req.user?.role !== 'admin') || req.query.mine === 'true') {
      sql += ' AND reporter_user_id = ?';
      params.push(req.user.id);
    }

    if (status && status !== 'All') {
      sql += ' AND status = ?';
      params.push(status);
    }

    if (district && district !== 'All') {
      sql += ' AND district = ?';
      params.push(district);
    }

    if (incident_type && incident_type !== 'All') {
      sql += ' AND incident_type = ?';
      params.push(incident_type);
    }

    if (search) {
      sql += ' AND (village_name LIKE ? OR description LIKE ? OR reporter_name LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s);
    }

    sql += ' ORDER BY created_at DESC';

    const reports = queryAll(db, sql, params);
    for (const report of reports) report.status_history = queryAll(db, 'SELECT * FROM report_status_history WHERE report_id = ? ORDER BY created_at', [report.id]);

    res.json({
      success: true,
      storage: 'sqlite',
      count: reports.length,
      reports
    });
  } catch (err) {
    console.error('Error fetching reports:', err);
    res.status(500).json({ success: false, error: 'Failed to retrieve reports' });
  }
});

// POST /api/reports
// Requires authenticated user when Supabase Auth is configured
router.post('/reports', requireAuth, upload.single('image'), async (req, res) => {
  try {
    const {
      incident_type,
      district,
      village_name,
      latitude,
      longitude,
      incident_date,
      approximate_time,
      elephant_count,
      description,
      reporter_name,
      reporter_contact
    } = req.body;

    const errors = [];

    if (!req.file) {
      errors.push('A photo is required to submit a report.');
    }

    if (!incident_type || !VALID_INCIDENT_TYPES.includes(incident_type)) {
      errors.push(`Incident type is required and must be one of: ${VALID_INCIDENT_TYPES.join(', ')}`);
    }

    if (!district || !ASSAM_DISTRICTS.includes(district)) {
      errors.push('District is required and must be a recognized Assam district.');
    }

    if (!village_name || typeof village_name !== 'string' || !village_name.trim()) {
      errors.push('Village name or landmark description is required.');
    }

    const lat = parseFloat(latitude);
    const lon = parseFloat(longitude);

    if (isNaN(lat) || isNaN(lon)) {
      errors.push('Valid numerical latitude and longitude are required.');
    } else if (lat < 24.0 || lat > 28.5 || lon < 89.5 || lon > 96.5) {
      errors.push(`Coordinates (${lat}, ${lon}) appear outside Assam (approx 24.0°N–28.5°N, 89.5°E–96.5°E).`);
    }

    if (!incident_date) {
      errors.push('Incident date is required.');
    }

    if (!description || typeof description !== 'string' || !description.trim()) {
      errors.push('Incident description is required.');
    }

    const count = parseInt(elephant_count, 10);
    const safeCount = isNaN(count) || count < 0 ? 0 : count;

    if (errors.length > 0) {
      if (req.file?.path) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({ success: false, errors });
    }

    let imageUrl = '';
    if (req.file && isSupabaseReportsDbConfigured()) {
      const supabase = getRequestSupabase(req);
      const ext = path.extname(req.file.originalname).toLowerCase();
      imageUrl = `${req.user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`;
      const { error: uploadError } = await supabase.storage.from(EVIDENCE_BUCKET).upload(imageUrl, req.file.buffer, { contentType: req.file.mimetype, upsert: false });
      if (uploadError) throw uploadError;
    } else if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    const now = new Date().toISOString();
    const resolvedReporterName = (reporter_name && reporter_name.trim())
      ? reporter_name.trim()
      : (req.user?.full_name || 'Community Member');
    const reporterUserId = req.user?.id || null;
    const reporterEmail = req.user?.email || null;

    if (isSupabaseReportsDbConfigured()) {
      const supabase = getRequestSupabase(req);
      if (!supabase) return res.status(401).json({ success: false, error: 'Sign in to submit reports.' });
      const { data: inserted, error } = await supabase
        .from('community_reports')
        .insert([{
          incident_type,
          district,
          village_name: village_name.trim(),
          latitude: lat,
          longitude: lon,
          incident_date,
          approximate_time: approximate_time ? approximate_time.trim() : 'Unspecified',
          elephant_count: safeCount,
          description: description.trim(),
          image_url: imageUrl,
          reporter_name: resolvedReporterName,
          reporter_contact: reporter_contact ? reporter_contact.trim() : 'Not Provided'
        }])
        .select()
        .single();

      if (error) {
        if (imageUrl && !imageUrl.startsWith('/')) await supabase.storage.from(EVIDENCE_BUCKET).remove([imageUrl]);
        throw error;
      }
      if (imageUrl && !imageUrl.startsWith('/')) {
        const { data: signed } = await supabase.storage.from(EVIDENCE_BUCKET).createSignedUrl(imageUrl, 1800);
        inserted.image_signed_url = signed?.signedUrl || null;
      }

      return res.status(201).json({
        success: true,
        message: 'Community report submitted for review.',
        disclaimer: 'Submitting this report logs data for monitoring only. It does not send an emergency alert.',
        report: inserted
      });
    }

    const db = await getDb();
    const insertResult = executeRun(
      db,
      `INSERT INTO community_reports (
        incident_type, district, village_name, latitude, longitude,
        incident_date, approximate_time, elephant_count, description,
        image_url, reporter_name, reporter_contact, reporter_user_id, reporter_email,
        status, reviewed_by, review_notes, reviewed_at, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        incident_type,
        district,
        village_name.trim(),
        lat,
        lon,
        incident_date,
        approximate_time ? approximate_time.trim() : 'Unspecified',
        safeCount,
        description.trim(),
        imageUrl,
        resolvedReporterName,
        reporter_contact ? reporter_contact.trim() : 'Not Provided',
        reporterUserId,
        reporterEmail,
        'Under Review',
        '',
        '',
        '',
        now
      ]
    );

    const newReport = queryOne(db, 'SELECT * FROM community_reports WHERE id = ?', [insertResult.lastInsertRowid]);
    executeRun(db, 'INSERT INTO report_status_history (report_id, status, actor_user_id, actor_name, notes, created_at) VALUES (?, ?, ?, ?, ?, ?)', [newReport.id, 'Under Review', reporterUserId, resolvedReporterName, '', now]);

    res.status(201).json({
      success: true,
      message: 'Community report submitted for review.',
      disclaimer: 'Submitting this report logs data for monitoring only. It does not send an emergency alert.',
      report: newReport
    });
  } catch (err) {
    console.error('Error submitting report:', err);
      if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    const detail = process.env.NODE_ENV === 'production' ? undefined : (err?.message || 'Unknown storage error');
    res.status(500).json({
      success: false,
      error: 'Internal server error processing report submission',
      ...(detail ? { detail } : {})
    });
  }
});

// PATCH /api/reports/:id/status
// Requires Forest Official / Administrator role when Supabase Auth is configured
router.patch('/reports/:id/status', requireOfficial, async (req, res) => {
  try {
    const reportId = parseInt(req.params.id, 10);
    const { status, reviewed_by, review_notes } = req.body;

    if (isNaN(reportId)) {
      return res.status(400).json({ success: false, error: 'Invalid report ID' });
    }

    if (!status || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        error: `Status must be one of: ${VALID_STATUSES.join(', ')}`
      });
    }
    if ((status === 'Rejected' || status === 'Needs More Information') && !String(review_notes || '').trim()) {
      return res.status(400).json({ success: false, error: status === 'Rejected' ? 'Add a reason before rejecting this report.' : 'Describe what information is needed.' });
    }

    const reviewedAt = new Date().toISOString();
    const reviewer = req.user
      ? `${req.user.full_name} (${req.user.division || 'Forest Official'})`
      : ((reviewed_by && reviewed_by.trim()) || 'Field Operations Administrator');
    const reviewerUserId = req.user?.id || null;

    if (isSupabaseReportsDbConfigured()) {
      const supabase = getRequestSupabase(req);
      if (!supabase) return res.status(401).json({ success: false, error: 'Sign in to review reports.' });
      const { data: existing, error: findErr } = await supabase
        .from('community_reports')
        .select('*')
        .eq('id', reportId)
        .maybeSingle();

      if (findErr) throw findErr;
      if (!existing) {
        return res.status(404).json({
          success: false,
          error: `Community report #${reportId} not found. Historical records are read-only.`
        });
      }

      const notes = (review_notes && review_notes.trim()) ? review_notes.trim() : existing.review_notes;

      const { data: updated, error: updateErr } = await supabase
        .from('community_reports')
        .update({
          status,
          reviewed_by: reviewer,
          reviewer_user_id: reviewerUserId,
          review_notes: notes,
          reviewed_at: reviewedAt
        })
        .eq('id', reportId)
        .select()
        .single();

      if (updateErr) throw updateErr;

      return res.json({
        success: true,
        message: `Report #${reportId} status updated to '${status}'.`,
        audit: {
          report_id: reportId,
          previous_status: existing.status,
          new_status: status,
          reviewed_by: reviewer,
          reviewed_at: reviewedAt
        },
        report: updated
      });
    }

    const db = await getDb();
    const existing = queryOne(db, 'SELECT * FROM community_reports WHERE id = ?', [reportId]);
    if (!existing) {
      return res.status(404).json({
        success: false,
        error: `Community report #${reportId} not found. (Historical baseline records are read-only.)`
      });
    }

    const notes = (review_notes && review_notes.trim()) ? review_notes.trim() : existing.review_notes;

    executeRun(
      db,
      `UPDATE community_reports 
       SET status = ?, reviewed_by = ?, reviewer_user_id = ?, review_notes = ?, reviewed_at = ?
       WHERE id = ?`,
      [status, reviewer, reviewerUserId, notes, reviewedAt, reportId]
    );
    executeRun(db, 'INSERT INTO report_status_history (report_id, status, actor_user_id, actor_name, notes, created_at) VALUES (?, ?, ?, ?, ?, ?)', [reportId, status, reviewerUserId, reviewer, notes, reviewedAt]);

    const updated = queryOne(db, 'SELECT * FROM community_reports WHERE id = ?', [reportId]);

    res.json({
      success: true,
      message: `Report #${reportId} status updated to '${status}'.`,
      audit: {
        report_id: reportId,
        previous_status: existing.status,
        new_status: status,
        reviewed_by: reviewer,
        reviewed_at: reviewedAt
      },
      report: updated
    });
  } catch (err) {
    console.error('Error updating report status:', err);
    res.status(500).json({ success: false, error: 'Failed to update report review status' });
  }
});

module.exports = router;
