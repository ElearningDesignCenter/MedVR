/**
 * Homepage content.
 * Each export maps to one section component in components/home/.
 */

const CDN = 'https://pub-6a51b5ce3f48426d85ef47ad3122e7dc.r2.dev/wp-content/cache/wpspeed/images';

export const heroTrustPills = [
  'Parkview Health',
  'Heart Rhythm Society',
  'Sonoran University',
  "Children's Health",
];

export const previewCategories = [
  { name: 'Emergency', icon: 'fa-triangle-exclamation', tone: 'c1' },
  { name: 'Critical Care', icon: 'fa-heart-pulse', tone: 'c2' },
  { name: 'Perinatal', icon: 'fa-baby', tone: 'c3' },
  { name: 'Mental Health', icon: 'fa-brain', tone: 'c4' },
  { name: 'Essentials', icon: 'fa-pills', tone: 'c5' },
  { name: 'Pediatric', icon: 'fa-child', tone: 'c6' },
];

export const previewStats = [
  { num: '300+', label: 'Scenarios' },
  { num: '18', label: 'Categories' },
  { num: '50+', label: 'Institutions' },
];

export const stats = [
  { num: '300', sup: '+', label: 'Clinical Scenarios', sub: 'Across 18 specialty categories' },
  { num: '50', sup: '+', label: 'Partner Institutions', sub: 'Universities & hospital systems' },
  { num: '94', sup: '%', label: 'Learner Satisfaction', sub: 'Parkview clinical study, 2024' },
  { num: '2.4', sup: '\u00d7', label: 'Faster Proficiency', sub: 'vs. traditional orientation' },
];

export const testimonials = [
  {
    org: 'McMaster University',
    body: 'Working with MedVR Education was exceptional. Their immersive VR platform enabled realistic clinical training, strengthened our research partnership, and created new opportunities for innovation in medical education.',
    initials: 'EB',
    avatarBg: '#0F2D52',
    name: 'Dr. Elif Bilgic, PhD',
    role: 'Assistant Professor & Education Scientist',
  },
  {
    org: 'Parkview Health',
    body: 'MedVR Education gave our clinicians flexible access to immersive simulation training, supporting pediatric education research while expanding learning opportunities beyond traditional simulation labs with exceptional implementation support.',
    initials: 'AF',
    avatarBg: '#0a3d2e',
    name: 'Alicia Floor, DNP, RN',
    role: 'Healthcare Simulation Specialist II',
  },
  {
    org: 'UT Southwestern Medical Center',
    body: 'We truly appreciate the attention to detail and creative approach to bringing our EVS processes to a Virtual Reality setting. We have seen improvements in not only work performance, but also confidence.',
    initials: 'DM',
    avatarBg: '#0F2D52',
    name: 'Darrell Martin, T-CHEST',
    role: 'Assistant Director, Environmental Services',
  },
  {
    org: "Texas Children's Hospital",
    body: 'MedVR Education is the platform of choice due to its dynamic products and services. The graphic fidelity and photorealism have been an amazing experience, and its XR training solutions are cost-effective, scalable, customizable, and deliver an outstanding learning experience.',
    initials: 'AR',
    avatarBg: '#155E75',
    name: 'Angie Rangel, PhD, DNP, RN, NPD-BC, LNC',
    role: 'Assistant Director',
  },
  {
    org: 'Heart Rhythm Society',
    body: 'Working with MedVR Education to develop Heart Rhythm VR has been a transformative experience. This innovative approach aligns with our strategic focus on digital innovation while providing exceptional EP education for our members and community.',
    initials: 'SK',
    avatarBg: '#0E7490',
    name: 'Schae Kane',
    role: 'Senior Manager, Digital Products',
  },
  {
    org: 'UT Southwestern Medical Center',
    body: 'Everyone I have dealt with at MedVR Education has been helpful, patient, and professional. Developing customized VR learning modules for our employees has been an outstanding experience.',
    initials: 'MM',
    avatarBg: '#1D4ED8',
    name: 'Melody Martinez, CTSCT',
    role: 'EVS Trainer',
  },
  {
    org: 'RRH',
    body: 'In addition to having a great product, the team is amazing to work with. They are quick to address concerns and continue creating valuable new content that supports realistic simulation training.',
    initials: 'DF',
    avatarBg: '#2563EB',
    name: 'David Foster',
    role: 'Education Team',
  },
];

export const whyCards = [
  {
    img: `${CDN}/83bcca89c524373e948051fd786577ba449b19a5.webp`,
    alt: 'AI-Humans - AI-driven patients',
    icon: 'fa-robot',
    title: 'Build Any Patient Case',
    eyebrow: 'AI-Humans',
    body: 'Describe a patient in plain English. Your students get a realistic conversation to practice with - no scripting, no actors.',
    href: '/ai-humans',
    reveal: 'from-l',
  },
  {
    img: `${CDN}/29c4a67659eb05d7ae1a96ed42739fa6cd682b53.webp`,
    alt: 'Multiplayer VR',
    icon: 'fa-users',
    title: 'Train Your Whole Cohort Together',
    eyebrow: 'Multiplayer',
    body: 'Students from anywhere can join the same scenario at once - no lab booking required.',
    href: '/simulation-library',
    reveal: '',
  },
  {
    img: `${CDN}/829591243f39912f6181f2adb1223466b5b0ea9e.webp`,
    alt: 'In-VR Customization',
    icon: 'fa-sliders',
    title: 'Match Your Curriculum',
    eyebrow: 'Customize',
    body: "Adjust scenarios to fit your program's exact learning goals, in or out of the headset.",
    href: '/simulation-library',
    reveal: '',
    delay: '.09s',
  },
  {
    img: `${CDN}/dc0ae2821104d52bdd159f28454a0a3b9a726186.webp`,
    alt: 'MedVR ED Connect',
    icon: 'fa-laptop',
    title: 'No Headset? No Problem',
    eyebrow: 'MedVR ED Connect',
    body: 'Join a live training session from any laptop - every student can take part, headset or not.',
    href: '/for-universities',
    reveal: 'from-r',
    delay: '.09s',
  },
];

export const xrFeatures = [
  {
    icon: `${CDN}/55307b9501ddef0fb627fd1b173ffff247d2aaf9.webp`,
    title: 'No Cables, No Setup',
    body: 'Works wirelessly on any Android-based headset - hand it to a student and go.',
  },
  {
    icon: `${CDN}/ef1c568217f0c76b9eb75e0ac9bc7f0a597ff3cf.webp`,
    title: 'Train Together, From Anywhere',
    body: 'Students join the same scenario from different rooms, dorms, or campuses.',
  },
  {
    icon: `${CDN}/f1636c4992699fc9965774a419dd9ed9bd22efeb.webp`,
    title: 'See How Each Student Is Doing',
    body: 'Clear, individual feedback after every session - not just a pass/fail.',
  },
];

export const categories = [
  { name: 'Emergency', count: 24, icon: 'fa-triangle-exclamation', tone: '' },
  { name: 'Critical Care', count: 18, icon: 'fa-heart-pulse', tone: '' },
  { name: 'Mental Health', count: 14, icon: 'fa-brain', tone: 'g' },
  { name: 'Perinatal', count: 16, icon: 'fa-baby', tone: 'n' },
  { name: 'Pediatric', count: 12, icon: 'fa-child-reaching', tone: '' },
  { name: 'Air Paramedic', count: 8, icon: 'fa-helicopter', tone: 'n' },
  { name: 'Oncology', count: 10, icon: 'fa-pills', tone: 'g' },
  { name: 'Regional Anesthesia', count: 9, icon: 'fa-syringe', tone: '' },
  { name: 'Patient Assessment', count: 22, icon: 'fa-stethoscope', tone: 'n' },
  { name: 'Surgical', count: 15, icon: 'fa-scissors', tone: '' },
  { name: 'Essentials', count: 28, icon: 'fa-kit-medical', tone: 'g' },
  { name: 'Allied Health', count: 11, icon: 'fa-user-nurse', tone: 'n' },
];

export const media = {
  heroVideo:
    'https://pub-6a51b5ce3f48426d85ef47ad3122e7dc.r2.dev/home/homebanner.mp4',
  hrsVideo:
    'https://prismic-io.s3.amazonaws.com/elearningwebsite/33c06821-0c38-4957-a0ba-6b16284661b0_HRS+promo.mp4',
  hrsPoster: `${CDN}/075f3184ccb39814219f3b9fbcde21cbffbd8ffd.webp`,
  aiHumansShot: `${CDN}/a2bfd1df5803fda106cc608991fba5e1e8cf23bc.webp`,
  dashboardShot: `${CDN}/29626175483d74dfdbe1db3cbbc90b7640355100.webp`,
  curriculumShot: `${CDN}/253499daf5f5280d6075088de29bd4e57b985450.webp`,
  xrBackdrop: 'https://pub-6a51b5ce3f48426d85ef47ad3122e7dc.r2.dev/wp-content/uploads/2020/10/benefits2.jpg',
  mixedRealityVimeo: 'https://player.vimeo.com/video/899189156?autoplay=0&title=0&byline=0&portrait=0',
};
