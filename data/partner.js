// ============================================================
//  MedVR Education - Partner With Us data
//  data/partner.js
// ============================================================

export const heroData = {
  eyebrow: 'Partnership Program',
  headline: 'Bring Clinical Simulation to Your Institution',
  subhead: "Whether you run a nursing program, a hospital residency, or an allied health department - MedVR Education integrates in days, not months. Join 50+ institutions already training with the world's largest XR clinical simulation library.",
  ctaPrimary: { label: 'Apply to Partner', href: '#partner-form' },
  ctaSecondary: { label: 'Download Partner Guide', href: '/partner-guide.pdf' },
  stats: [
    { value: '50+', label: 'Partner Institutions' },
    { value: '208+', label: 'Clinical Scenarios' },
    { value: '94%', label: 'Learner Satisfaction' },
    { value: '2.4×', label: 'Faster Proficiency' },
  ],
};

export const partnerTypes = [
  {
    id: 'universities',
    icon: '🎓',
    title: 'Universities & Healthcare Education Programs',
    description:
      'Support nursing, allied health, and other healthcare programs with immersive simulations designed to reinforce clinical skills, decision-making, and patient communication. Educators can also create custom AI-Human patient cases aligned with their learning objectives.',
    bullets: [
      'Over 200 immersive simulations across a wide range of clinical specialties and disciplines',
      'Scenarios designed to support clinical skills, reasoning, communication, and competency development',
      'Educator analytics track learner performance and progress',
      'SCORM and xAPI integration supports existing LMS workflows',
    ],
    cta: 'For Universities →',
    href: '/for-universities',
    accent: 'blue',
  },
  {
    id: 'hospitals',
    icon: '🏥',
    title: 'Hospitals & Health Systems',
    description:
      'Onboarding, residency, and continuing education. Deploy across departments with centralized analytics and no lab scheduling overhead.',
    bullets: [
      'New hire onboarding in VR from day one',
      'Residency programs: reduce time to independent practice',
      'CE credits and competency verification built-in',
      'Multi-site deployment with enterprise SSO',
    ],
    cta: 'For Hospitals →',
    href: '/for-hospitals',
    accent: 'green',
  },
  {
    id: 'distributors',
    icon: '🌐',
    title: 'Strategic Partnerships',
    description:
      'Partner with MedVR Education to expand access to immersive clinical education and develop innovative training solutions for healthcare professionals.',
    bullets: [
      'Collaborative content and simulation development',
      'Custom training solutions for organizations and professional associations',
      'Technology and platform integration opportunities',
      'Partnership opportunities tailored to shared educational goals',
    ],
    cta: 'Explore Reseller Program →',
    href: '#partner-form',
    accent: 'navy',
  },
  {
    id: 'custom',
    icon: '🛠️',
    title: 'Custom VR Development',
    description:
      'Collaborate with MedVR Education to build bespoke VR, AR, or AI-Humans content tailored to your exact clinical workflows. At 1/10th of industry development rates.',
    bullets: [
      'VR, AR, haptics, and AI virtual human development',
      'Physics-based interactions and multiplayer support',
      'Cross-platform: Meta Quest, Vive, PC, OpenXR',
      'You retain ownership - monetize your content on our platform',
    ],
    cta: 'Start a Custom Build →',
    href: '#partner-form',
    accent: 'green',
  },
];

export const benefits = [
  {
    icon: '🤖',
    title: 'AI-Humans Authoring',
    body:
      'Build custom AI patient simulations in minutes with our no-code authoring tool. Set condition, personality, and language. No developers needed.',
  },
  {
    icon: '🔗',
    title: 'LMS Integration',
    body:
      'SCORM 1.2, SCORM 2004, and xAPI support out of the box. MedVR Education plugs directly into Canvas, Blackboard, Moodle, and more.',
  },
  {
    icon: '🥽',
    title: 'VR + Browser',
    body:
      'Learners train on Meta Quest headsets or directly in a web browser - no hardware required to get started. Scale hardware adoption at your own pace.',
  },
  {
    icon: '🌍',
    title: 'Multilingual Support',
    body:
      'Scenarios available in English, Spanish, French, German, Russian, and Mandarin, with more added regularly.',
  },
  {
    icon: '🤝',
    title: 'Expand the Reach of Your Expertise',
    body: 'Partner with MedVR Education to transform your clinical expertise into immersive XR experiences that elevate training, engage learners, and showcase innovation.',
  },
  {
    icon: '👥',
    title: 'Multi-user VR Sessions',
    body: 'One session, multiple locations. Learners and proctors collaborate in real time using voice chat - across the same facility or globally.',
  },
];

export const process = [
  {
    step: 'Apply',
    title: 'Submit Your Partnership Application',
    body: 'Fill out the form below. Tell us about your program size, specialties, and goals. We respond within one business day.',
  },
  {
    step: 'Discovery',
    title: 'Faculty Demo & Needs Assessment',
    body: 'A MedVR Education solutions specialist walks your team through the platform. We map scenarios to your curriculum objectives and identify any custom-content needs.',
  },
  {
    step: 'Pilot',
    title: 'Run a Structured Pilot',
    body: '30-day pilot with a cohort of your choice. We provide setup, training, and a dedicated success manager. Learner satisfaction and competency data collected throughout.',
  },
  {
    step: 'Launch',
    title: 'Full Deployment',
    body: 'LMS integration, faculty training, and a go-live plan tailored to your academic calendar or fiscal year. Ongoing support included in every partnership tier.',
  },
];

export const testimonial = {
  quote:
    'MedVR Education gave our nursing students something no lab could - unlimited, realistic patient encounters on their own schedule. Our NCLEX first-time pass rate went up 11 points in the first year of the partnership.',
  name: 'Dr. Patricia Osei',
  title: 'Director of Nursing Education',
  institution: 'Parkview Health System',
  avatar: '/images/testimonials/dr-osei.jpg',
  stat: { value: '+11 pts', label: 'NCLEX First-Time Pass Rate' },
};

export const formFields = {
  heading: 'Apply to Partner',
  subheading:
    'Tell us about your institution. We\'ll reach out within one business day with next steps.',
  institutionTypes: [
    'University / Nursing School',
    'Hospital / Health System',
    'Community College',
    'Distributor / Reseller',
    'Content Development Partner',
    'Other',
  ],
  programSizes: [
    'Under 100 learners',
    '100–500 learners',
    '500–2,000 learners',
    '2,000+ learners',
  ],
};