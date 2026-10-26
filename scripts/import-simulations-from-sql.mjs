// import * as dotenv from 'dotenv';
// import { fileURLToPath } from 'url';
// import { dirname, join } from 'path';
// import { MongoClient } from 'mongodb';
// import { readFileSync } from 'fs';

// const __dirname = dirname(fileURLToPath(import.meta.url));
// dotenv.config({ path: join(__dirname, '..', '.env.local') });

// const MONGODB_URI = process.env.MONGODB_URI;
// if (!MONGODB_URI) { console.error('Missing MONGODB_URI'); process.exit(1); }

// const SQL_FILE = join(__dirname, '..', 'scripts', 'u199036537_medvr.sql');

// // Change to Infinity for full import
// const LIMIT = Infinity;

// const CATEGORY_MAP = {
//   'essentials-collection':         'essentials',
//   'head-to-toe-assessment':        'patient-assessment',
//   'emergency-collection':          'emergency',
//   'critical-care-collection':      'critical-care',
//   'oncology-collection':           'oncology',
//   'airway-management-collection':  'airway',
//   'regional-anesthesia':           'regional-anesthesia',
//   'medication-administration':     'medication',
//   'tactical-combat-casualty-care': 'tactical',
//   'pediatric-collection':          'pediatric',
//   'mental-health-treatment':       'mental-health',
//   'perinatal-collection':          'perinatal',
//   'air-paramedic':                 'air-paramedic',
//   'ems-collection':                'ems',
//   'ems':                           'ems',
//   'patient-assessment':            'patient-assessment',
//   'surgical-collection':           'surgical',
//   'environmental-services':        'essentials',
//   'allied-healthcare':             'allied-health',
// };

// function stripHtml(html) {
//   if (!html) return '';
//   let s = html
//     .replace(/<br\s*\/?>/gi, '\n')
//     .replace(/<\/p>/gi, '\n')
//     .replace(/<[^>]+>/g, '');
//   const pairs = [
//     ['\\r\\n','\n'],['\\n','\n'],['&amp;','&'],['&lt;','<'],['&gt;','>'],
//     ['&nbsp;',' '],['&quot;','"'],["&#8217;","'"],["&#8216;","'"],
//     ['&#8211;','–'],['&#8212;','-'],['&#8230;','…'],['&hellip;','…'],
//   ];
//   for (const [f,t] of pairs) s = s.split(f).join(t);
//   s = s.replace(/&#(\d+);/g, (_,c) => String.fromCharCode(parseInt(c)));
//   return s.replace(/ +/g,' ').replace(/\n +/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
// }

// function extractLi(html) {
//   if (!html) return [];
//   const items = [];
//   const re = /<li[^>]*>([\s\S]*?)<\/li>/gi;
//   let m;
//   while ((m = re.exec(html)) !== null) {
//     const t = stripHtml(m[1]).trim();
//     if (t && t.length > 2) items.push(t);
//   }
//   return items;
// }

// function splitDescAndList(html) {
//   if (!html) return { desc: '', items: [] };
//   const idx = html.search(/<ul/i);
//   if (idx === -1) return { desc: stripHtml(html).trim(), items: [] };
//   return {
//     desc:  stripHtml(html.slice(0, idx)).trim(),
//     items: extractLi(html.slice(idx)),
//   };
// }

// function unescape(s) {
//   return s.replace(/\\'/g,"'").replace(/\\\\/g,'\\').replace(/\\n/g,'\n').replace(/\\r/g,'\r');
// }

// function safeInt(v, d=0) {
//   const n = parseInt(String(v||'').trim());
//   return isNaN(n) ? d : n;
// }

// console.log('Reading SQL file...');
// const content = readFileSync(SQL_FILE, 'utf8');
// console.log('Loaded ' + Math.round(content.length/1024) + 'KB\n');

// // Posts with banner_video = real solutions
// const realPids = new Set(
//   [...content.matchAll(/\(\d+,\s*(\d+),\s*'banner_video',\s*'https?:[^']+'\)/g)]
//   .map(m => m[1])
// );
// console.log('Posts with banner_video: ' + realPids.size);

// // Parse posts
// const allPosts = {};
// const postRe = /\((\d+),\s*\d+,\s*'(\d{4}-\d{2}-\d{2}[^']*)',\s*'[^']*',\s*'([\s\S]*?)',\s*'([^']+)',\s*'([^']*)',\s*'([^']+)',\s*'[^']*',\s*'[^']*',\s*'[^']*',\s*'([^']+)',\s*'[^']*',\s*'[^']*',\s*'[^']*',\s*'[^']*',\s*'[^']*',\s*\d+,\s*'[^']*',\s*\d+,\s*'([^']+)',\s*'[^']*',\s*\d+\)/g;
// let m;
// while ((m = postRe.exec(content)) !== null) {
//   allPosts[m[1]] = {
//     id:m[1], date:m[2], content:unescape(m[3]),
//     title:unescape(m[4]), excerpt:unescape(m[5]),
//     status:m[6], slug:m[7], post_type:m[8],
//   };
// }

// const valid = [...realPids]
//   .filter(pid => allPosts[pid]?.post_type === 'solutions')
//   .map(pid => allPosts[pid])
//   .sort((a,b) => parseInt(a.id) - parseInt(b.id));
// console.log('Valid solutions: ' + valid.length + '\n');

// // Parse postmeta
// const metaMap = {};
// const metaRe = /\(\d+,\s*(\d+),\s*'([^']+)',\s*'([\s\S]*?)'\s*\)/g;
// while ((m = metaRe.exec(content)) !== null) {
//   const [,pid,key,val] = m;
//   if (!metaMap[pid]) metaMap[pid] = {};
//   metaMap[pid][key] = unescape(val);
// }

// // Parse terms
// const termMap = {};
// const termRe = /\((\d+),\s*'([^']+)',\s*'([^']+)'/g;
// while ((m = termRe.exec(content)) !== null) termMap[m[1]] = {name:m[2],slug:m[3]};

// const ttMap = {};
// const ttRe = /\((\d+),\s*(\d+),\s*'marketplace_category'/g;
// while ((m = ttRe.exec(content)) !== null) ttMap[m[1]] = m[2];

// const relMap = {};
// const relRe = /\((\d+),\s*(\d+)[,)]/g;
// while ((m = relRe.exec(content)) !== null) {
//   if (!relMap[m[1]]) relMap[m[1]] = [];
//   relMap[m[1]].push(m[2]);
// }

// // Parse attachments
// const attachMap = {};
// const attRe = /\(\d+,\s*(\d+),\s*'_wp_attached_file',\s*'([^']+)'\)/g;
// while ((m = attRe.exec(content)) !== null) {
//   attachMap[m[1]] = 'https://medvr.education/wp-content/uploads/' + m[2];
// }

// // Build scenarios
// const limit = LIMIT === Infinity ? valid.length : Math.min(LIMIT, valid.length);
// console.log('Building ' + limit + ' scenarios...\n');
// const scenarios = [];

// for (let i = 0; i < limit; i++) {
//   const post = valid[i];
//   const pid  = post.id;
//   const meta = metaMap[pid] || {};

//   // Categories
//   const categories = [];
//   for (const ttid of relMap[pid] || []) {
//     const termid = ttMap[ttid];
//     if (termid) {
//       const term = termMap[termid];
//       if (term) {
//         const mapped = CATEGORY_MAP[term.slug] || term.slug;
//         if (!categories.includes(mapped)) categories.push(mapped);
//       }
//     }
//   }
//   const primary = categories[0] || 'essentials';

//   // Amenities
//   const ac = safeInt(meta.amenities_loop);
//   let simType='', duration='', ageGroup='', targetAudience='';
//   const extraAmenities = [];
//   for (let j=0; j<ac; j++) {
//     const t = (meta[`amenities_loop_${j}_title`]||'').trim();
//     const d = (meta[`amenities_loop_${j}_description`]||'').trim();
//     if      (t.includes('SIMULATION TYPE'))     simType       = d;
//     else if (t.includes('SIMULATION DURATION')) duration      = d;
//     else if (t.includes('PATIENT AGE GROUP'))   ageGroup      = d;
//     else if (t.includes('TARGET AUDIENCE'))     targetAudience = d;
//     else if (t && d) extraAmenities.push({ title:t, value:d });
//   }

//   // Content
//   const aboutCourse   = stripHtml(post.content).trim();
//   const objectives    = extractLi(meta.learning_objective || '');
//   const references    = extractLi(meta.reference || '');
//   if (!references.length && meta.reference) {
//     const r = stripHtml(meta.reference).trim();
//     if (r) references.push(r);
//   }

//   // Core skills
//   const csCount = safeInt(meta.core_skills_training_tab);
//   const coreSkills = [];
//   for (let j=0; j<csCount; j++) {
//     const name  = (meta[`core_skills_training_tab_${j}_tab_name`]||'').trim();
//     const desc  = meta[`core_skills_training_tab_${j}_tab_description`]||'';
//     const thumb = meta[`core_skills_training_tab_${j}_tab_thumb`]||'';
//     if (name) coreSkills.push({
//       title: name,
//       description: stripHtml(desc).trim(),
//       image: attachMap[thumb]||'',
//     });
//   }

//   // Training - paragraph + bullets
//   const { desc: trainingDescription, items: trainingFeatures }     = splitDescAndList(meta.training_description||'');
//   const { desc: assessmentDescription, items: assessmentFeatures } = splitDescAndList(meta.assessment_description||'');
//   const { desc: customizationDescription, items: customizationOptions } = splitDescAndList(meta.custom_text_content||'');

//   // Platform features
//   const tbCount = safeInt(meta.tag_box);
//   let hasAiPatient=false, hasNLP=false, hasMultiplayer=false, hasPhysicsBased=false;
//   const tagBoxItems = [];
//   for (let j=0; j<tbCount; j++) {
//     const text  = (meta[`tag_box_${j}_tag_text`]||'').replace(/<[^>]+>/g,' ').trim();
//     const imgId = meta[`tag_box_${j}_tag_image`]||'';
//     const tl    = text.toLowerCase();
//     if (tl.includes('ai patient'))                                  hasAiPatient   = true;
//     if (tl.includes('natural lang'))                                hasNLP         = true;
//     if (tl.includes('multi-player')||tl.includes('multiplayer'))   hasMultiplayer = true;
//     if (tl.includes('physics'))                                     hasPhysicsBased = true;
//     if (text) tagBoxItems.push({ text, image: attachMap[imgId]||'' });
//   }

//   // Images
//   const thumbId         = meta._thumbnail_id||'';
//   const image           = attachMap[thumbId]||'';
//   const trainingImage   = attachMap[meta.training_thumb||'']||'';
//   const assessmentImage = attachMap[meta.assessment_thumb||'']||'';
//   const customSectionImage = attachMap[meta.custom_section_image||'']||'';

//   scenarios.push({
//     id: i+1, wpId: parseInt(pid), slug: post.slug, title: post.title,
//     description: post.excerpt || stripHtml(post.content).slice(0,200),
//     aboutCourse, image, bannerImage: image,
//     videoUrl:        meta.banner_video||'',
//     trainingImage, assessmentImage, customSectionImage,
//     category: primary, categories,
//     tag: primary.replace(/-/g,' ').replace(/\b\w/g,l=>l.toUpperCase()),
//     simulationType: simType, duration, ageGroup, targetAudience, extraAmenities,
//     objectives, references, coreSkills,
//     customizationDescription, customizationOptions,
//     trainingDescription, trainingFeatures,
//     assessmentDescription, assessmentFeatures,
//     tagBoxItems, hasAiPatient, hasNLP, hasMultiplayer, hasPhysicsBased,
//     difficulty: 'Intermediate', active: true,
//     publishedAt: new Date(post.date), createdAt: new Date(), updatedAt: new Date(),
//   });

//   console.log('[' + (i+1) + '/' + limit + '] ' + post.title);
//   console.log('  cat:' + primary + ' | obj:' + objectives.length + ' | skills:' + coreSkills.length + ' | custOpts:' + customizationOptions.length);
//   console.log('  training:' + trainingFeatures.length + ' bullets | assessment:' + assessmentFeatures.length + ' bullets');
//   console.log();
// }

// const client = new MongoClient(MONGODB_URI);
// try {
//   await client.connect();
//   console.log('Connected to MongoDB');
//   const col = client.db('medvr_education_web').collection('scenarios');
//   await col.deleteMany({});
//   if (scenarios.length) await col.insertMany(scenarios);
//   await col.createIndex({ id:1 },{ unique:true });
//   await col.createIndex({ slug:1 });
//   await col.createIndex({ category:1 });
//   await col.createIndex({ wpId:1 });
//   await col.createIndex({ title:'text', description:'text' });
//   console.log('Inserted ' + scenarios.length + ' scenarios');

//   const sample = await col.findOne({ slug: 'ng-tube-insertion' });
//   if (sample) {
//     console.log('\nSample (NG Tube):');
//     console.log('  simType:    ' + sample.simulationType);
//     console.log('  objectives: ' + sample.objectives.length);
//     console.log('  coreSkills: ' + sample.coreSkills.length);
//     console.log('  custOpts:   ' + sample.customizationOptions.length);
//     console.log('  training:   ' + sample.trainingFeatures.length + ' bullets');
//     console.log('  assessment: ' + sample.assessmentFeatures.length + ' bullets');
//     console.log('  tagBox:     ' + sample.tagBoxItems.length + ' items');
//   }
// } finally {
//   await client.close();
// }

// console.log('\n=== Done ===');

import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { MongoClient } from 'mongodb';
import { readFileSync } from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '..', '.env.local') });

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) { console.error('Missing MONGODB_URI'); process.exit(1); }

const SQL_FILE = join(__dirname, '..', 'scripts', 'u199036537_medvr.sql');

const LIMIT = Infinity;

const CATEGORY_MAP = {
  'essentials-collection':         'essentials',
  'head-to-toe-assessment':        'patient-assessment',
  'emergency-collection':          'emergency',
  'critical-care-collection':      'critical-care',
  'oncology-collection':           'oncology',
  'airway-management-collection':  'airway',
  'regional-anesthesia':           'regional-anesthesia',
  'medication-administration':     'medication',
  'tactical-combat-casualty-care': 'tactical',
  'pediatric-collection':          'pediatric',
  'mental-health-treatment':       'mental-health',
  'perinatal-collection':          'perinatal',
  'air-paramedic':                 'air-paramedic',
  'ems-collection':                'ems',
  'ems':                           'ems',
  'patient-assessment':            'patient-assessment',
  'surgical-collection':           'surgical',
  'environmental-services':        'essentials',
  'allied-healthcare':             'allied-health',
};

const IMAGE_REMAP = {
  'https://medvr.education/wp-content/uploads/2022/06/physics-based.png': '/solutions/physics-based.png',
  'https://medvr.education/wp-content/uploads/2022/06/multiplayer.png':   '/solutions/multi-player.png',
  'https://medvr.education/wp-content/uploads/2023/01/NLP.png':           '/solutions/neural-language.png',
  'https://medvr.education/wp-content/uploads/2023/01/AI-patient.png':    '/solutions/ai-patient.png',
};

function remapImage(url) {
  return IMAGE_REMAP[url] || url;
}

function stripHtml(html) {
  if (!html) return '';
  let s = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]+>/g, '');
  const pairs = [
    ['\\r\\n','\n'],['\\n','\n'],['&amp;','&'],['&lt;','<'],['&gt;','>'],
    ['&nbsp;',' '],['&quot;','"'],["&#8217;","'"],["&#8216;","'"],
    ['&#8211;','–'],['&#8212;','-'],['&#8230;','…'],['&hellip;','…'],
  ];
  for (const [f,t] of pairs) s = s.split(f).join(t);
  s = s.replace(/&#(\d+);/g, (_,c) => String.fromCharCode(parseInt(c)));
  return s.replace(/ +/g,' ').replace(/\n +/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
}

function extractLi(html) {
  if (!html) return [];
  const items = [];
  const re = /<li[^>]*>([\s\S]*?)<\/li>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const t = stripHtml(m[1]).trim();
    if (t && t.length > 2) items.push(t);
  }
  return items;
}

function splitDescAndList(html) {
  if (!html) return { desc: '', items: [] };
  const idx = html.search(/<ul/i);
  if (idx === -1) return { desc: stripHtml(html).trim(), items: [] };
  return {
    desc:  stripHtml(html.slice(0, idx)).trim(),
    items: extractLi(html.slice(idx)),
  };
}

function unescape(s) {
  return s.replace(/\\'/g,"'").replace(/\\\\/g,'\\').replace(/\\n/g,'\n').replace(/\\r/g,'\r');
}

function safeInt(v, d=0) {
  const n = parseInt(String(v||'').trim());
  return isNaN(n) ? d : n;
}

console.log('Reading SQL file...');
const content = readFileSync(SQL_FILE, 'utf8');
console.log('Loaded ' + Math.round(content.length/1024) + 'KB\n');

const realPids = new Set(
  [...content.matchAll(/\(\d+,\s*(\d+),\s*'banner_video',\s*'https?:[^']+'\)/g)]
  .map(m => m[1])
);
console.log('Posts with banner_video: ' + realPids.size);

const allPosts = {};
const postRe = /\((\d+),\s*\d+,\s*'(\d{4}-\d{2}-\d{2}[^']*)',\s*'[^']*',\s*'([\s\S]*?)',\s*'([^']+)',\s*'([^']*)',\s*'([^']+)',\s*'[^']*',\s*'[^']*',\s*'[^']*',\s*'([^']+)',\s*'[^']*',\s*'[^']*',\s*'[^']*',\s*'[^']*',\s*'[^']*',\s*\d+,\s*'[^']*',\s*\d+,\s*'([^']+)',\s*'[^']*',\s*\d+\)/g;
let m;
while ((m = postRe.exec(content)) !== null) {
  allPosts[m[1]] = {
    id:m[1], date:m[2], content:unescape(m[3]),
    title:unescape(m[4]), excerpt:unescape(m[5]),
    status:m[6], slug:m[7], post_type:m[8],
  };
}

const valid = [...realPids]
  .filter(pid => allPosts[pid]?.post_type === 'solutions')
  .map(pid => allPosts[pid])
  .sort((a,b) => parseInt(b.id) - parseInt(a.id));

console.log('Valid solutions: ' + valid.length + '\n');

const metaMap = {};
const metaRe = /\(\d+,\s*(\d+),\s*'([^']+)',\s*'([\s\S]*?)'\s*\)/g;
while ((m = metaRe.exec(content)) !== null) {
  const [,pid,key,val] = m;
  if (!metaMap[pid]) metaMap[pid] = {};
  metaMap[pid][key] = unescape(val);
}

const termMap = {};
const termRe = /\((\d+),\s*'([^']+)',\s*'([^']+)'/g;
while ((m = termRe.exec(content)) !== null) termMap[m[1]] = {name:m[2],slug:m[3]};

const ttMap = {};
const ttRe = /\((\d+),\s*(\d+),\s*'marketplace_category'/g;
while ((m = ttRe.exec(content)) !== null) ttMap[m[1]] = m[2];

const relMap = {};
const relRe = /\((\d+),\s*(\d+)[,)]/g;
while ((m = relRe.exec(content)) !== null) {
  if (!relMap[m[1]]) relMap[m[1]] = [];
  relMap[m[1]].push(m[2]);
}

const attachMap = {};
const attRe = /\(\d+,\s*(\d+),\s*'_wp_attached_file',\s*'([^']+)'\)/g;
while ((m = attRe.exec(content)) !== null) {
  attachMap[m[1]] = 'https://medvr.education/wp-content/uploads/' + m[2];
}

const limit = LIMIT === Infinity ? valid.length : Math.min(LIMIT, valid.length);
console.log('Building ' + limit + ' scenarios...\n');
const scenarios = [];

for (let i = 0; i < limit; i++) {
  const post = valid[i];
  const pid  = post.id;
  const meta = metaMap[pid] || {};

  const categories = [];
  for (const ttid of relMap[pid] || []) {
    const termid = ttMap[ttid];
    if (termid) {
      const term = termMap[termid];
      if (term) {
        const mapped = CATEGORY_MAP[term.slug] || term.slug;
        if (!categories.includes(mapped)) categories.push(mapped);
      }
    }
  }
  const primary = categories[0] || 'essentials';

  const ac = safeInt(meta.amenities_loop);
  let simType='', duration='', ageGroup='', targetAudience='';
  const extraAmenities = [];
  for (let j=0; j<ac; j++) {
    const t = (meta[`amenities_loop_${j}_title`]||'').trim();
    const d = (meta[`amenities_loop_${j}_description`]||'').trim();
    if      (t.includes('SIMULATION TYPE'))     simType        = d;
    else if (t.includes('SIMULATION DURATION')) duration       = d;
    else if (t.includes('PATIENT AGE GROUP'))   ageGroup       = d;
    else if (t.includes('TARGET AUDIENCE'))     targetAudience = d;
    else if (t && d) extraAmenities.push({ title:t, value:d });
  }

  const aboutCourse = stripHtml(post.content).trim();
  const objectives  = extractLi(meta.learning_objective || '');
  const references  = extractLi(meta.reference || '');
  if (!references.length && meta.reference) {
    const r = stripHtml(meta.reference).trim();
    if (r) references.push(r);
  }

  const csCount = safeInt(meta.core_skills_training_tab);
  const coreSkills = [];
  for (let j=0; j<csCount; j++) {
    const name  = (meta[`core_skills_training_tab_${j}_tab_name`]||'').trim();
    const desc  = meta[`core_skills_training_tab_${j}_tab_description`]||'';
    const thumb = meta[`core_skills_training_tab_${j}_tab_thumb`]||'';
    if (name) coreSkills.push({
      title:       name,
      description: stripHtml(desc).trim(),
      image:       remapImage(attachMap[thumb]||''),
    });
  }

  const { desc: trainingDescription,      items: trainingFeatures      } = splitDescAndList(meta.training_description||'');
  const { desc: assessmentDescription,    items: assessmentFeatures    } = splitDescAndList(meta.assessment_description||'');
  const { desc: customizationDescription, items: customizationOptions  } = splitDescAndList(meta.custom_text_content||'');

  const tbCount = safeInt(meta.tag_box);
  let hasAiPatient=false, hasNLP=false, hasMultiplayer=false, hasPhysicsBased=false;
  const tagBoxItems = [];
  for (let j=0; j<tbCount; j++) {
    const text  = (meta[`tag_box_${j}_tag_text`]||'').replace(/<[^>]+>/g,' ').trim();
    const imgId = meta[`tag_box_${j}_tag_image`]||'';
    const tl    = text.toLowerCase();
    if (tl.includes('ai patient'))                                hasAiPatient    = true;
    if (tl.includes('natural lang'))                              hasNLP          = true;
    if (tl.includes('multi-player')||tl.includes('multiplayer')) hasMultiplayer  = true;
    if (tl.includes('physics'))                                   hasPhysicsBased = true;
    if (text) tagBoxItems.push({ text, image: remapImage(attachMap[imgId]||'') });
  }

  const thumbId            = meta._thumbnail_id||'';
  const image              = remapImage(attachMap[thumbId]||'');
  const trainingImage      = remapImage(attachMap[meta.training_thumb||'']||'');
  const assessmentImage    = remapImage(attachMap[meta.assessment_thumb||'']||'');
  const customSectionImage = remapImage(attachMap[meta.custom_section_image||'']||'');

  scenarios.push({
    id: i+1, wpId: parseInt(pid), slug: post.slug, title: post.title,
    description: post.excerpt || stripHtml(post.content).slice(0,200),
    aboutCourse, image, bannerImage: image,
    videoUrl:         meta.banner_video||'',
    trainingImage, assessmentImage, customSectionImage,
    category: primary, categories,
    tag: primary.replace(/-/g,' ').replace(/\b\w/g,l=>l.toUpperCase()),
    simulationType: simType, duration, ageGroup, targetAudience, extraAmenities,
    objectives, references, coreSkills,
    customizationDescription, customizationOptions,
    trainingDescription, trainingFeatures,
    assessmentDescription, assessmentFeatures,
    tagBoxItems, hasAiPatient, hasNLP, hasMultiplayer, hasPhysicsBased,
    difficulty: 'Intermediate', active: true,
    publishedAt: new Date(post.date), createdAt: new Date(), updatedAt: new Date(),
  });

  console.log('[' + (i+1) + '/' + limit + '] ' + post.title);
  console.log('  cat:' + primary + ' | obj:' + objectives.length + ' | skills:' + coreSkills.length + ' | custOpts:' + customizationOptions.length);
  console.log('  training:' + trainingFeatures.length + ' bullets | assessment:' + assessmentFeatures.length + ' bullets');
  console.log();
}

const client = new MongoClient(MONGODB_URI);
try {
  await client.connect();
  console.log('Connected to MongoDB');
  const col = client.db('medvr_education_web').collection('scenarios');
  await col.deleteMany({});
  if (scenarios.length) await col.insertMany(scenarios);
  await col.createIndex({ id:1 },{ unique:true });
  await col.createIndex({ slug:1 });
  await col.createIndex({ category:1 });
  await col.createIndex({ wpId:1 });
  await col.createIndex({ title:'text', description:'text' });
  console.log('Inserted ' + scenarios.length + ' scenarios');

  const sample = await col.findOne({ slug: 'ng-tube-insertion' });
  if (sample) {
    console.log('\nSample (NG Tube):');
    console.log('  simType:    ' + sample.simulationType);
    console.log('  objectives: ' + sample.objectives.length);
    console.log('  coreSkills: ' + sample.coreSkills.length);
    console.log('  custOpts:   ' + sample.customizationOptions.length);
    console.log('  training:   ' + sample.trainingFeatures.length + ' bullets');
    console.log('  assessment: ' + sample.assessmentFeatures.length + ' bullets');
    console.log('  tagBox:     ' + sample.tagBoxItems.length + ' items');
  }
} finally {
  await client.close();
}

console.log('\n=== Done ===');