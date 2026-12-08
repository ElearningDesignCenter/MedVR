/**
 * Site-wide content.
 * Edit here instead of inside components - every layout piece reads from this file.
 */

export const siteConfig = {
  name: 'MedVR Education',
  tagline: "World's Largest XR Healthcare Simulation Library",
  description:
    "MedVR Education - World's largest XR healthcare simulation library for nursing programs and hospital systems.",
  url: 'https://medvr.education',
  logo: '/logos/brand-nav.webp',
  logoWhite: 'https://pub-6a51b5ce3f48426d85ef47ad3122e7dc.r2.dev/wp-content/uploads/2025/12/MedVR-Logo_White_R-1-scaled.png',
  contact: {
    phone: '517-213-9447',
    email: 'support@medvr.education',
    address: '3750 Market St, Philadelphia, PA 19104',
  },
};

export const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'For Universities', href: '/for-universities' },
  { label: 'For Hospitals', href: '/for-hospitals' },
  { label: 'Simulation Library', href: '/simulation-library' },
  { label: 'AI-Humans', href: '/ai-humans' },
  { label: 'XR Platform', href: '/xr-platform' },
  { label: 'Blog', href: '/blog' },
  { label: 'Partner With Us', href: '/partner-with-us' },
  { label: 'About Us', href: '/about-us' },
];

export const footerColumns = [
  {
    title: 'Solutions',
    links: [
      { label: 'For Universities', href: '/for-universities' },
      { label: 'For Hospitals', href: '/for-hospitals' },
      { label: 'AI-Humans Platform', href: '/ai-humans' },
      { label: 'XR Platform', href: '/xr-platform' },
    ],
  },
  {
    title: 'Library',
    links: [
      { label: 'Browse All Scenarios', href: '/simulation-library' },
      { label: 'Emergency', href: '/simulation-library?category=emergency' },
      { label: 'Critical Care', href: '/simulation-library?category=critical-care' },
      { label: 'Allied Health', href: '/simulation-library?category=allied-health' },
    ],
  },
  {
    title: 'Featured',
    links: [
      { label: 'VR Simulation', href: '/why-train-with-vr-simulations' },
      { label: 'Clinical simulation in VR', href: '/clinical-simulations-in-vr' },
      { label: 'Virtual Reality Medical Simulation', href: '/virtual-reality-medical-simulation' },
    ],
  },
];

const CDN = 'https://pub-6a51b5ce3f48426d85ef47ad3122e7dc.r2.dev/wp-content/cache/wpspeed/images';

export const partnerLogos = [
  { alt: 'UCLA', src: `${CDN}/3baeca151827676965700a285101466e431ff79e.webp` },
  { alt: 'Virtual Reality', src: `${CDN}/d085b2838c50955a77676e83c23dc9972cf14b26.webp` },
  { alt: 'Toledo', src: `${CDN}/8769b7178f01ef255a7a15354157cae862d59470.webp` },
  { alt: 'MedCerts', src: `${CDN}/dd55eb7313ef96dbd760ed1032198fb94242b8f5.webp` },
  { alt: 'VR Simulation', src: `${CDN}/d17f516ab6577db75606e02b2e0e36137f597294.webp` },
  { alt: 'ASPE', src: `${CDN}/96fc1c477a3174b4678e83683829b54d9da731eb.webp` },
  { alt: 'SimGhost', src: `${CDN}/aa0a93ea90568d27c59923f49482f2d20f3e0e70.webp` },
  { alt: 'UT Southwestern', src: `${CDN}/66127c2a38948543130bdda39bbcb327a556f4bf.webp` },
  { alt: 'Texas Health', src: `${CDN}/f77df4168d928878078a499ec8206a9658fb4174.webp` },
  { alt: 'Compass Group', src: `${CDN}/92620821c85023764411d146d56b4f62197e40b9.webp` },
  { alt: 'Mount Sinai', src: 'https://pub-6a51b5ce3f48426d85ef47ad3122e7dc.r2.dev/wp-content/uploads/2022/03/mount-sinai-500.png' },
  { alt: 'Kennesaw State', src: `${CDN}/7eb0972c6211de1065f321a194d5a92b71d3a69c.webp` },
  { alt: 'University of Utah', src: `${CDN}/6383f9c7b97af0d3dab7bb26f980c98ee07d7b74.webp` },
  { alt: 'Heart Rhythm Society', src: `${CDN}/1ec78f84dcef50819813058448a604f54f0e6d71.webp` },
  { alt: 'WellStar', src: `${CDN}/9e56e6b67f5004dd2f485dbd16809bebdd800863.webp` },
  { alt: 'Clinical Sim', src: `${CDN}/f03ea9fddf816b27ea597e48bc188618a973b11e.webp` },
  { alt: 'Rochester Regional Health', src: `${CDN}/c203bf371cb106e715cc68a48b929f09c7c32954.webp` },
  { alt: 'LifeBridge Health', src: `${CDN}/7a74205b43418d99855ffeb948ed25ad5ecf2b67.webp` },
  { alt: 'VR Training', src: `${CDN}/f884f2b11255673eab500faa8ff325f0f7caf399.webp` },
  { alt: 'University of Pennsylvania', src: `${CDN}/b636d6ddf63a0ad7b697522c10c913e9c7d1f726.webp` },
  { alt: 'VR Nursing', src: `${CDN}/5c6c6a2b7abe4a5e2ce98059c967f2fecba59973.webp` },
  { alt: 'Concept Manufacturing', src: `${CDN}/c6f98accf8d84c410fd0b42dee1fda267928da89.webp` },
  { alt: 'VR Simulation', src: `${CDN}/18b6109a7e460d11a5ac815e4056a25b23b2ab53.webp` },
  { alt: 'VR Nursing', src: `${CDN}/ae3ab34996df0b2d572b1143239678cb3df78a67.webp` },
  { alt: 'UNC', src: 'https://pub-6a51b5ce3f48426d85ef47ad3122e7dc.r2.dev/wp-content/uploads/2024/02/UNC-logo.png' },
  { alt: 'Virtual Med', src: `${CDN}/abc2318fb90d5b8a2b864b3315fdd0249fe0d16e.webp` },
  { alt: 'Boston Scientific', src: `${CDN}/10cde3ce5a1db72b236a38aa383ce01ffc6b0ead.webp` },
  { alt: 'Newbridge', src: `${CDN}/1f0f5bde294fad614c531e35a6effd295a215507.webp` },
  { alt: 'Dayton Medical', src: `${CDN}/bf02bcdd4b78bdb684bf1b5ddb72314b1a7e43a0.webp` },
  { alt: '59th Medical Wing', src: `${CDN}/eaa95ca9c33d6608fae0c96908cef4818a28891e.webp` },
  { alt: 'PHC', src: `${CDN}/1fae5d30dc0e16ec7dfb5bcdac497deda32e3885.webp` },
  { alt: 'LMU', src: `${CDN}/3f96b8d50d6f8d9d6de1af5223debb54bbb1e3b3.webp` },
  { alt: 'Ithaca College', src: `${CDN}/5dffdf0ae18500851f37c5ce0bc06d8711e9c8e2.webp` },
  { alt: 'Niagara College', src: `${CDN}/77afea1754bfc05b0290c6c9810ce4d3a092a2eb.webp` },
  { alt: 'University of Texas', src: 'https://pub-6a51b5ce3f48426d85ef47ad3122e7dc.r2.dev/wp-content/uploads/2025/10/UniversityofTexas.webp' },
  { alt: 'Des Moines University', src: 'https://pub-6a51b5ce3f48426d85ef47ad3122e7dc.r2.dev/wp-content/uploads/2025/10/DesMoinesUniversity.webp' },
];

export const assets = { CDN };
