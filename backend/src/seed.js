const fs = require('fs');
const path = require('path');
const { getDb, queryAll, executeRun } = require('./db');

async function seed({ includeDemoReports = true } = {}) {
  console.log('[Seed] Initializing SQLite database...');
  const db = await getDb();

  // Check existing historical records
  const existingHistorical = queryAll(db, 'SELECT COUNT(*) as count FROM historical_incidents');
  if (existingHistorical[0].count === 0) {
    console.log('[Seed] Seeding verified Colab historical sample records...');
    const sampleFilePath = path.join(__dirname, '..', 'data', 'historical_sample_records.json');
    if (fs.existsSync(sampleFilePath)) {
      const sampleData = JSON.parse(fs.readFileSync(sampleFilePath, 'utf8'));
      for (const rec of sampleData) {
        executeRun(
          db,
          `INSERT INTO historical_incidents (
            district, village_name, latitude, longitude, inc_mon, inc_year, season,
            animal_death, animal_injury, human_death, human_injury, crop_damage,
            property_damage, total, data_source, is_sample_record, verification_note
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            rec.district,
            rec.village_name || '',
            rec.latitude,
            rec.longitude,
            rec.inc_mon || 'Unspecified',
            rec.inc_year || 2022,
            rec.season || 'Monsoon',
            rec.animal_death || 0,
            rec.animal_injury || 0,
            rec.human_death || 0,
            rec.human_injury || 0,
            rec.crop_damage || 0,
            rec.property_damage || 0,
            rec.total || 0,
            rec.data_source || 'Project Notebook Sample',
            1, // is_sample_record = 1
            rec.verification_note || 'Verified notebook excerpt'
          ]
        );
      }
      console.log(`[Seed] Inserted ${sampleData.length} verified historical sample records.`);
    }
  } else {
    console.log(`[Seed] Historical records already present (${existingHistorical[0].count} records).`);
  }

  if (!includeDemoReports) {
    console.log('[Seed] Skipping demo community reports.');
    console.log('[Seed] Database initialization complete!');
    return;
  }

  // Check existing community reports
  const existingReports = queryAll(db, 'SELECT COUNT(*) as count FROM community_reports');
  if (existingReports[0].count === 0) {
    console.log('[Seed] Seeding initial community submitted reports...');
    const demoReports = [
      {
        incident_type: 'Crop Raiding',
        district: 'Goalpara',
        village_name: 'Matia (Paddy Field Sector 3)',
        latitude: 25.9214,
        longitude: 90.9852,
        incident_date: '2026-11-20',
        approximate_time: 'Dusk (18:30 - 19:45)',
        elephant_count: 8,
        description: 'Herd of 8 elephants including 2 sub-adults entered standing Sali paddy fields near forest fringe. Extensive crop damage in ~3 bighas. Villagers used tin sheets and spotlights from safe distance. Herd departed toward reserve forest.',
        image_url: '',
        reporter_name: 'Biren Rabha',
        reporter_contact: 'Krishi Sahayak Committee',
        status: 'Under Review',
        reviewed_by: '',
        review_notes: '',
        reviewed_at: '',
        created_at: '2026-11-20T20:15:00.000Z'
      },
      {
        incident_type: 'Property Damage',
        district: 'Udalguri',
        village_name: 'Dhansiri Tea Estate Line 4',
        latitude: 26.7198,
        longitude: 92.2985,
        incident_date: '2026-11-18',
        approximate_time: 'Late Night (01:15)',
        elephant_count: 3,
        description: 'Three elephants broke kitchen boundary wall searching for stored grains. No human injuries. Tea garden anti-depredation team mobilized drum beats and directed herd away.',
        image_url: '',
        reporter_name: 'Tiken Daimary',
        reporter_contact: 'Local Panchayat Member',
        status: 'Verified',
        reviewed_by: 'P. Das (Forest Beat Officer, Udalguri Range)',
        review_notes: 'Inspected on-site Nov 19. Kitchen wall structural damage verified. Ex-gratia relief form distributed. No retaliatory action reported.',
        reviewed_at: '2026-11-19T11:30:00.000Z',
        created_at: '2026-11-18T06:30:00.000Z'
      },
      {
        incident_type: 'Herd Sighting',
        district: 'Golaghat',
        village_name: 'Numaligarh Morangi Corridor',
        latitude: 26.5812,
        longitude: 93.7250,
        incident_date: '2026-11-21',
        approximate_time: 'Early Morning (05:45)',
        elephant_count: 14,
        description: 'Large family herd safely crossing through open agricultural corridor towards Karbi Anglong foothills. Highway traffic slowed voluntarily. No aggression or panic observed.',
        image_url: '',
        reporter_name: 'Monoj Gogoi',
        reporter_contact: 'Nature Guide & Wildlife Volunteer',
        status: 'Verified',
        reviewed_by: 'K. Saikia (Honorary Wildlife Warden, Golaghat)',
        review_notes: 'Visual confirmation corroborated with forest watch tower logbook. Safe passage confirmed.',
        reviewed_at: '2026-11-21T09:00:00.000Z',
        created_at: '2026-11-21T07:10:00.000Z'
      },
      {
        incident_type: 'Herd Sighting',
        district: 'Nagaon',
        village_name: 'Samaguri Bamboo Clump Area',
        latitude: 26.4215,
        longitude: 92.8310,
        incident_date: '2026-11-22',
        approximate_time: 'Afternoon (14:30)',
        elephant_count: 5,
        description: 'Five elephants observed foraging quietly in bamboo grove 400m from village settlement. Village youth alerted; elders requested people to maintain distance and not throw stones.',
        image_url: '',
        reporter_name: 'Pranab Bora',
        reporter_contact: 'Samaguri Youth Club',
        status: 'Under Review',
        reviewed_by: '',
        review_notes: '',
        reviewed_at: '',
        created_at: '2026-11-22T15:20:00.000Z'
      },
      {
        incident_type: 'Human Injury',
        district: 'Baksa',
        village_name: 'Subankhata Foothills',
        latitude: 26.7842,
        longitude: 91.3120,
        incident_date: '2026-11-12',
        approximate_time: 'Dusk (18:10)',
        elephant_count: 1,
        description: 'Villager collecting firewood in buffer fringe startled a lone male elephant. Victim suffered shoulder fracture escaping down embankment. Taken to Tamulpur Civil Hospital.',
        image_url: '',
        reporter_name: 'Dhananjay Boro',
        reporter_contact: 'Village Defense Party Secretary',
        status: 'Closed',
        reviewed_by: 'M. Basumatary (Range Forest Officer, Baksa)',
        review_notes: 'Medical treatment provided at Tamulpur CHC. Solitary tusker guided safely back into Manas National Park interior by tracking squad. Incident closed.',
        reviewed_at: '2026-11-14T16:00:00.000Z',
        created_at: '2026-11-12T19:40:00.000Z'
      }
    ];

    for (const r of demoReports) {
      executeRun(
        db,
        `INSERT INTO community_reports (
          incident_type, district, village_name, latitude, longitude, incident_date,
          approximate_time, elephant_count, description, image_url, reporter_name,
          reporter_contact, status, reviewed_by, review_notes, reviewed_at, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          r.incident_type,
          r.district,
          r.village_name,
          r.latitude,
          r.longitude,
          r.incident_date,
          r.approximate_time,
          r.elephant_count,
          r.description,
          r.image_url,
          r.reporter_name,
          r.reporter_contact,
          r.status,
          r.reviewed_by,
          r.review_notes,
          r.reviewed_at,
          r.created_at
        ]
      );
    }
    console.log(`[Seed] Inserted ${demoReports.length} demo community reports.`);
  } else {
    console.log(`[Seed] Community reports already present (${existingReports[0].count} records).`);
  }

  console.log('[Seed] Database initialization complete!');
}

if (require.main === module) {
  seed().catch(err => {
    console.error('[Seed Error]', err);
    process.exit(1);
  });
}

module.exports = { seed };
