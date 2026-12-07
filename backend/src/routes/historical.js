const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { getDb, queryAll } = require('../db');
const { isSupabaseDbConfigured, createAdminClient } = require('../supabaseClient');

const AGGREGATES_PATH = path.join(__dirname, '..', '..', 'data', 'dataset_aggregates.json');

// GET /api/historical-incidents
router.get('/historical-incidents', async (req, res) => {
  try {
    const { district, year, season, impact_type, search, limit = 500, offset = 0 } = req.query;

    if (isSupabaseDbConfigured()) {
      const supabase = createAdminClient();
      let query = supabase
        .from('historical_incidents')
        .select('*', { count: 'exact' })
        .order('inc_year', { ascending: false })
        .order('id', { ascending: true })
        .range(parseInt(offset, 10), parseInt(offset, 10) + parseInt(limit, 10) - 1);

      if (district && district !== 'All') query = query.eq('district', district);
      if (year && year !== 'All') query = query.eq('inc_year', parseInt(year, 10));
      if (season && season !== 'All') query = query.eq('season', season);

      if (impact_type && impact_type !== 'All') {
        if (impact_type === 'human_fatalities') query = query.gt('human_death', 0);
        else if (impact_type === 'human_injuries') query = query.gt('human_injury', 0);
        else if (impact_type === 'animal_fatalities') query = query.gt('animal_death', 0);
        else if (impact_type === 'crop_damage') query = query.gt('crop_damage', 0);
        else if (impact_type === 'property_damage') query = query.gt('property_damage', 0);
      }

      if (search) {
        query = query.or(`district.ilike.%${search}%,village_name.ilike.%${search}%,data_source.ilike.%${search}%`);
      }

      const { data, count, error } = await query;
      if (error) throw error;

      return res.json({
        success: true,
        storage: 'supabase',
        data_status: 'Sample coordinates loaded from Supabase historical_incidents; summary totals cover 820 records.',
        total_count: count || data.length,
        returned_count: data.length,
        records: data
      });
    }

    const db = await getDb();
    let sql = 'SELECT * FROM historical_incidents WHERE 1=1';
    const params = [];

    if (district && district !== 'All') {
      sql += ' AND district = ?';
      params.push(district);
    }

    if (year && year !== 'All') {
      sql += ' AND inc_year = ?';
      params.push(parseInt(year, 10));
    }

    if (season && season !== 'All') {
      sql += ' AND season = ?';
      params.push(season);
    }

    if (impact_type && impact_type !== 'All') {
      if (impact_type === 'human_fatalities') {
        sql += ' AND human_death > 0';
      } else if (impact_type === 'human_injuries') {
        sql += ' AND human_injury > 0';
      } else if (impact_type === 'animal_fatalities') {
        sql += ' AND animal_death > 0';
      } else if (impact_type === 'crop_damage') {
        sql += ' AND crop_damage > 0';
      } else if (impact_type === 'property_damage') {
        sql += ' AND property_damage > 0';
      }
    }

    if (search) {
      sql += ' AND (district LIKE ? OR village_name LIKE ? OR data_source LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s);
    }

    sql += ' ORDER BY inc_year DESC, id ASC LIMIT ? OFFSET ?';
    params.push(parseInt(limit, 10), parseInt(offset, 10));

    const records = queryAll(db, sql, params);

    const countSql = 'SELECT COUNT(*) as total FROM historical_incidents WHERE 1=1';
    const countParams = params.slice(0, -2);
    const totalCount = queryAll(
      db,
      countSql + sql.replace('SELECT * FROM historical_incidents WHERE 1=1', '').replace(/ ORDER BY.*$/, ''),
      countParams
    )[0]?.total || records.length;

    res.json({
      success: true,
      storage: 'sqlite',
      data_status: 'Verified sample coordinates (35 points) loaded alongside 820-record aggregates.',
      total_count: totalCount,
      returned_count: records.length,
      records
    });
  } catch (err) {
    console.error('Error fetching historical incidents:', err);
    res.status(500).json({ success: false, error: 'Failed to retrieve historical incidents' });
  }
});

// GET /api/summary
router.get('/summary', async (req, res) => {
  try {
    let aggregates = {};
    if (fs.existsSync(AGGREGATES_PATH)) {
      aggregates = JSON.parse(fs.readFileSync(AGGREGATES_PATH, 'utf8'));
    }

    let totalReports = 0;
    let underReview = 0;
    let verified = 0;
    let closed = 0;
    let historicalSampleCount = 0;

    if (isSupabaseDbConfigured()) {
      const supabase = createAdminClient();
      const [{ data: reportsData }, { count: histCount }] = await Promise.all([
        supabase.from('community_reports').select('status'),
        supabase.from('historical_incidents').select('*', { count: 'exact', head: true })
      ]);

      const list = reportsData || [];
      totalReports = list.length;
      underReview = list.filter(r => r.status === 'Under Review').length;
      verified = list.filter(r => r.status === 'Verified').length;
      closed = list.filter(r => r.status === 'Closed').length;
      historicalSampleCount = histCount || 0;
    } else {
      const db = await getDb();
      const communityStats = queryAll(db, `
        SELECT 
          COUNT(*) as total_reports,
          SUM(CASE WHEN status = 'Under Review' THEN 1 ELSE 0 END) as under_review_count,
          SUM(CASE WHEN status = 'Verified' THEN 1 ELSE 0 END) as verified_count,
          SUM(CASE WHEN status = 'Closed' THEN 1 ELSE 0 END) as closed_count
        FROM community_reports
      `)[0];

      totalReports = communityStats.total_reports || 0;
      underReview = communityStats.under_review_count || 0;
      verified = communityStats.verified_count || 0;
      closed = communityStats.closed_count || 0;
      historicalSampleCount = queryAll(db, 'SELECT COUNT(*) as count FROM historical_incidents')[0]?.count || 0;
    }

    res.json({
      success: true,
      meta: {
        title: "Assam Human-Elephant Conflict Monitoring & Incident Mapping",
        time_span: "2010–2024",
        official_warning_disclaimer: "Monitoring and research platform only. Not an emergency dispatch service."
      },
      historical_dataset: {
        documented_total_records: aggregates.dataset_summary?.total_records || 820,
        sample_records_in_db: historicalSampleCount,
        note: "820 historical events documented (2010–2024). Map displays verified sample locations pending full spreadsheet upload.",
        impact_totals: aggregates.impact_totals || {},
        yearly_incidents: aggregates.yearly_incidents || [],
        monthly_incidents: aggregates.monthly_incidents || [],
        seasonal_incidents: aggregates.seasonal_incidents || [],
        district_incidents: aggregates.district_incidents || [],
        top_data_sources: aggregates.top_data_sources || [],
        geographic_bounds: aggregates.dataset_summary?.geographic_bounds || {}
      },
      community_reports: {
        total: totalReports,
        under_review: underReview,
        verified: verified,
        closed: closed,
        note: "Community reports are stored separately from historical records."
      },
      model_status: {
        connected: false,
        state: "EXPERIMENTAL_MODEL_UNAVAILABLE",
        notice: "Model integration pending. Tested models showed negative R2 (-0.748 for Random Forest) on the 2024 holdout."
      }
    });
  } catch (err) {
    console.error('Error fetching summary:', err);
    res.status(500).json({ success: false, error: 'Failed to retrieve summary metrics' });
  }
});

module.exports = router;
