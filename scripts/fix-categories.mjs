import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { MongoClient } from 'mongodb';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '..', '.env.local') });

const MONGODB_URI = process.env.MONGODB_URI;

const CATEGORY_MAP = {
  'emergency-collection':          'emergency',
  'critical-care-collection':      'critical-care',
  'patient-assessment':            'patient-assessment',
  'essentials-collection':         'essentials',
  'ems-collection':                'ems',
  'head-to-toe-assessment':        'patient-assessment',
  'mental-health-treatment':       'mental-health',
  'surgical-collection':           'surgical',
  'medication-administration':     'medication',
  'pediatric-collection':          'pediatric',
  'airway-management-collection':  'airway',
  'allied-healthcare':             'allied-health',
  'regional-anesthesia':           'regional-anesthesia',
  'perinatal-collection':          'perinatal',
  'oncology-collection':           'oncology',
  'air-paramedic':                 'air-paramedic',
  'tactical-combat-casualty-care': 'tactical',
  'environmental-services':        'essentials',
};

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function getCategoryFromWP(slug) {
  try {
    const res = await fetch(`https://medvr.education/solution/${slug}/`, {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    if (!res.ok) return null;
    const html = await res.text();

    // Find marketplace_category in the HTML
    const matches = html.match(/marketplace_category\/([\w-]+)\//g);
    if (!matches) return null;

    const categories = [...new Set(matches.map(m => {
      const slug = m.replace('marketplace_category/', '').replace(/\//g, '');
      return CATEGORY_MAP[slug] || null;
    }).filter(Boolean))];

    return categories[0] || null;
  } catch {
    return null;
  }
}

const client = new MongoClient(MONGODB_URI);
try {
  await client.connect();
  const col = client.db('medvr_education_web').collection('scenarios');
  const scenarios = await col.find({}).project({ _id:1, slug:1, title:1 }).toArray();

  console.log('Updating categories for ' + scenarios.length + ' scenarios...\n');
  let updated = 0, failed = 0;

  for (let i = 0; i < scenarios.length; i++) {
    const s = scenarios[i];
    const category = await getCategoryFromWP(s.slug);

    if (category) {
      await col.updateOne({ _id: s._id }, {
        $set: {
          category,
          tag: category.replace(/-/g,' ').replace(/\b\w/g, l => l.toUpperCase())
        }
      });
      updated++;
      console.log('[' + (i+1) + '/' + scenarios.length + '] ' + s.title + ' → ' + category);
    } else {
      failed++;
      console.log('[' + (i+1) + '/' + scenarios.length + '] ' + s.title + ' → NOT FOUND');
    }

    await sleep(300);
  }

  console.log('\nUpdated: ' + updated + ' | Failed: ' + failed);
} finally {
  await client.close();
}