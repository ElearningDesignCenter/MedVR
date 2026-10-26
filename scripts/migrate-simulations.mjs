import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { MongoClient } from 'mongodb';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '..', '.env.local') });

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) { console.error('Missing MONGODB_URI'); process.exit(1); }

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

const CATEGORY_MAP = {
  'essentials-collection':        'essentials',
  'head-to-toe-assessment':       'patient-assessment',
  'emergency-collection':         'emergency',
  'critical-care-collection':     'critical-care',
  'oncology-collection':          'oncology',
  'airway-management-collection': 'airway',
  'regional-anesthesia':          'regional-anesthesia',
  'medication-administration':    'medication',
  'tactical-combat-casualty-care':'tactical',
  'pediatric-collection':         'pediatric',
  'mental-health-treatment':      'mental-health',
  'perinatal-collection':         'perinatal',
  'air-paramedic':                'air-paramedic',
  'ems-collection':               'ems',
  'patient-assessment':           'patient-assessment',
  'surgical-collection':          'surgical',
  'environmental-services':       'essentials',
  'allied-healthcare':            'allied-health',
};

function stripTags(html) {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replace(/&amp;/g,'&').replace(/&#8217;/g,"'").replace(/&#8211;/g,'–').replace(/&nbsp;/g,' ').trim();
}

async function fetchPage(url) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' } });
    if (res.ok) return res.text();
    if (res.status === 503 && attempt < 3) { await sleep(10000); continue; }
    if (res.status === 400 || res.status === 404) return null;
    throw new Error(`HTTP ${res.status} ${url}`);
  }
}

function extractListingItems(html) {
  const items = [];
  const cardRegex = /<img[^>]+src="([^"]+)"[^>]*>[\s\S]*?<h3[^>]*>([\s\S]*?)<\/h3>[\s\S]*?<p>([\s\S]*?)<\/p>[\s\S]*?href="(https:\/\/medvr\.education\/solution\/[^"]+)"/g;
  let match;
  while ((match = cardRegex.exec(html)) !== null) {
    items.push({
      image:       match[1].trim(),
      title:       stripTags(match[2]),
      description: stripTags(match[3]),
      url:         match[4].trim(),
    });
  }
  return items;
}

function extractSlug(url) {
  return url.replace(/\/$/, '').split('/').pop();
}

function extractDetailData(html, basicData) {
  // ── Simulation type, duration, age, audience ─────────────
  const simType  = html.match(/SIMULATION TYPE[\s\S]*?<h5[^>]*>([\s\S]*?)<\/h5>/i);
  const duration = html.match(/SIMULATION DURATION[\s\S]*?<h5[^>]*>([\s\S]*?)<\/h5>/i);
  const ageGroup = html.match(/PATIENT AGE GROUP[\s\S]*?<h5[^>]*>([\s\S]*?)<\/h5>/i);
  const audience = html.match(/TARGET AUDIENCE[\s\S]*?<h5[^>]*>([\s\S]*?)<\/h5>/i);

  // ── Category - ONLY from breadcrumbs or schema, not nav ──
  // Use JSON-LD schema articleSection which is most reliable
  const schemaMatch = html.match(/"articleSection"\s*:\s*"([^"]+)"/);
  const categories = [];
  if (schemaMatch) {
    schemaMatch[1].split(',').forEach(section => {
      const trimmed = section.trim().toLowerCase().replace(/\s+/g, '-');
      // Map common names
      const mapped = CATEGORY_MAP[trimmed] ||
        CATEGORY_MAP[trimmed + '-collection'] ||
        trimmed;
      if (!categories.includes(mapped)) categories.push(mapped);
    });
  }
  if (categories.length === 0) categories.push('essentials');

  // ── About the Course ──────────────────────────────────────
  const aboutMatch = html.match(/About The Course:([\s\S]*?)(?:Learning Objectives:|<h2)/i);
  const aboutCourse = aboutMatch ? stripTags(aboutMatch[1]).trim() : '';

  // ── Learning Objectives - stop at Reference ───────────────
  const objectives = [];
  const objSection = html.match(/Learning Objectives:([\s\S]*?)(?=Reference:|<h2|Customize Your Program)/i);
  if (objSection) {
    const liRegex = /<li[^>]*>([\s\S]*?)<\/li>/g;
    let liMatch;
    while ((liMatch = liRegex.exec(objSection[1])) !== null) {
      const obj = stripTags(liMatch[1]).trim();
      if (obj && obj.length > 10 && obj.length < 300) objectives.push(obj);
    }
  }

  // ── References ────────────────────────────────────────────
  const references = [];
  const refSection = html.match(/Reference:([\s\S]*?)(?=<h2|Customize Your Program|<\/section)/i);
  if (refSection) {
    const liRegex = /<li[^>]*>([\s\S]*?)<\/li>/g;
    let liMatch;
    while ((liMatch = liRegex.exec(refSection[1])) !== null) {
      const ref = stripTags(liMatch[1]).trim();
      if (ref && ref.length > 5) references.push(ref);
    }
    // Also try plain paragraph text if no li
    if (references.length === 0) {
      const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/g;
      let pMatch;
      while ((pMatch = pRegex.exec(refSection[1])) !== null) {
        const ref = stripTags(pMatch[1]).trim();
        if (ref && ref.length > 10) references.push(ref);
      }
    }
  }

  // ── Customization Options ─────────────────────────────────
  const customizationOptions = [];
  const custSection = html.match(/Customize Your Program[\s\S]*?<ul[^>]*>([\s\S]*?)<\/ul>/i);
  if (custSection) {
    const liRegex = /<li[^>]*>([\s\S]*?)<\/li>/g;
    let liMatch;
    while ((liMatch = liRegex.exec(custSection[1])) !== null) {
      const opt = stripTags(liMatch[1]).trim();
      if (opt) customizationOptions.push(opt);
    }
  }

  // ── Training section ──────────────────────────────────────
  const trainingSection = html.match(/## Training[\s\S]*?<section|<h2[^>]*>Training<\/h2>([\s\S]*?)(?=<h2|Assessment)/i);
  let trainingDescription = '';
  const trainingFeatures = [];
  if (trainingSection) {
    const pMatch = trainingSection[1]?.match(/<p[^>]*>([\s\S]*?)<\/p>/);
    if (pMatch) trainingDescription = stripTags(pMatch[1]).trim();
    const liRegex = /<li[^>]*>([\s\S]*?)<\/li>/g;
    let liMatch;
    while ((liMatch = liRegex.exec(trainingSection[1] || '')) !== null) {
      const f = stripTags(liMatch[1]).trim();
      if (f) trainingFeatures.push(f);
    }
  }

  // ── Assessment section ────────────────────────────────────
  const assessSection = html.match(/<h2[^>]*>Assessment<\/h2>([\s\S]*?)(?=<h2|<footer|sd-cta)/i);
  let assessmentDescription = '';
  const assessmentFeatures = [];
  if (assessSection) {
    const pMatch = assessSection[1]?.match(/<p[^>]*>([\s\S]*?)<\/p>/);
    if (pMatch) assessmentDescription = stripTags(pMatch[1]).trim();
    const liRegex = /<li[^>]*>([\s\S]*?)<\/li>/g;
    let liMatch;
    while ((liMatch = liRegex.exec(assessSection[1] || '')) !== null) {
      const f = stripTags(liMatch[1]).trim();
      if (f) assessmentFeatures.push(f);
    }
  }

  // ── Banner image (largest image on page) ─────────────────
  const bannerMatch = html.match(/src="(https:\/\/medvr\.education\/wp-content\/uploads\/[^"]+(?:1920x1080|1568x882)[^"]*\.(?:jpg|png|webp))"/);
  const bannerImage = bannerMatch ? bannerMatch[1] : basicData.image;

  // ── Thumbnail (card image) ────────────────────────────────
  const thumbMatch = html.match(/src="(https:\/\/medvr\.education\/wp-content\/uploads\/[^"]+(?:1280x720|768x432)[^"]*\.(?:jpg|png|webp))"/);
  const image = thumbMatch ? thumbMatch[1] : basicData.image;

  // ── Video URL ─────────────────────────────────────────────
  const videoMatch = html.match(/src="(https:\/\/[^"]+\.mp4)"/);
  const videoUrl = videoMatch ? videoMatch[1] : '';

  // ── Platform features ─────────────────────────────────────
  const hasAiPatient    = html.includes('AI-patient') || html.includes('AI Patient');
  const hasNLP          = html.includes('NLP') || html.includes('Natural Language');
  const hasMultiplayer  = html.includes('multiplayer') || html.includes('Multi-player');
  const hasPhysicsBased = html.includes('physics-based') || html.includes('Physics-based');

  return {
    simulationType:       simType  ? stripTags(simType[1])  : '',
    duration:             duration ? stripTags(duration[1]) : '',
    ageGroup:             ageGroup ? stripTags(ageGroup[1]) : '',
    targetAudience:       audience ? stripTags(audience[1]) : '',
    category:             categories[0] || 'essentials',
    categories,
    aboutCourse,
    objectives,
    references,
    customizationOptions,
    trainingDescription,
    trainingFeatures,
    assessmentDescription,
    assessmentFeatures,
    image:                image || basicData.image,
    bannerImage:          bannerImage || image || basicData.image,
    videoUrl,
    hasAiPatient,
    hasNLP,
    hasMultiplayer,
    hasPhysicsBased,
  };
}

async function main() {
  console.log('=== Simulation Library Migration (Latest 5) ===\n');

  const html     = await fetchPage('https://medvr.education/clinical-study/');
  const allItems = extractListingItems(html).slice(0, 5);
  console.log(`Found ${allItems.length} scenarios\n`);

  const scenarios = [];

  for (let i = 0; i < allItems.length; i++) {
    const item = allItems[i];
    console.log(`[${i + 1}/5] ${item.title}`);
    try {
      const detailHtml = await fetchPage(item.url);
      const detail     = extractDetailData(detailHtml, item);
      const slug       = extractSlug(item.url);

      scenarios.push({
        id:                   i + 1,
        slug,
        title:                item.title,
        description:          item.description,
        aboutCourse:          detail.aboutCourse,
        image:                detail.image || item.image,
        bannerImage:          detail.bannerImage,
        videoUrl:             detail.videoUrl,
        category:             detail.category,
        categories:           detail.categories,
        tag:                  detail.category.replace(/-/g,' ').replace(/\b\w/g,l=>l.toUpperCase()),
        simulationType:       detail.simulationType,
        duration:             detail.duration,
        ageGroup:             detail.ageGroup,
        targetAudience:       detail.targetAudience,
        objectives:           detail.objectives,
        references:           detail.references,
        customizationOptions: detail.customizationOptions,
        trainingDescription:  detail.trainingDescription,
        trainingFeatures:     detail.trainingFeatures,
        assessmentDescription:detail.assessmentDescription,
        assessmentFeatures:   detail.assessmentFeatures,
        hasAiPatient:         detail.hasAiPatient,
        hasNLP:               detail.hasNLP,
        hasMultiplayer:       detail.hasMultiplayer,
        hasPhysicsBased:      detail.hasPhysicsBased,
        coreSkills:           [],
        difficulty:           'Intermediate',
        active:               true,
        wpUrl:                item.url,
        createdAt:            new Date(),
        updatedAt:            new Date(),
      });

      console.log(`  ✓ category: ${detail.category}`);
      console.log(`  ✓ objectives: ${detail.objectives.length}`);
      console.log(`  ✓ references: ${detail.references.length}`);
      console.log(`  ✓ customization: ${detail.customizationOptions.length}`);
      console.log(`  ✓ training features: ${detail.trainingFeatures.length}`);
      console.log(`  ✓ assessment features: ${detail.assessmentFeatures.length}`);

      await sleep(2000);
    } catch (err) {
      console.error(`  ✗ ${err.message}`);
    }
  }

  const client = new MongoClient(MONGODB_URI);
  try {
    await client.connect();
    const col = client.db('medvr_education_web').collection('scenarios');
    await col.deleteMany({});
    if (scenarios.length) await col.insertMany(scenarios);
    await col.createIndex({ id: 1 }, { unique: true });
    await col.createIndex({ category: 1 });
    await col.createIndex({ slug: 1 });
    await col.createIndex({ title: 'text', description: 'text' });
    console.log(`\n✓ Saved ${scenarios.length} scenarios`);
  } finally {
    await client.close();
  }
}

main().catch(err => { console.error(err); process.exit(1); });