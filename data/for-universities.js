/* ============================================================
   MedVR Education - For Universities
   data/for-universities.js

   All page copy lives here. Components map over these objects.
   ============================================================ */

export const heroData = {
  eyebrow: 'For Nursing & Health Sciences Programs',
  headline: 'Students Need Hundreds of Clinical Hours.',
  headlineAccent: 'Simulation Can Cover Up to 50% of it.',
  description:
    'Provide your learners with unlimited access to hundreds of VR simulations that support consistent skills development wherever learning takes place. Reduce scheduling constraints, expand hands-on practice opportunities, and lessen reliance on physical simulation labs and mannequin maintenance - allowing faculty to focus more on teaching and learner assessment.',
  primaryCta: { label: 'Book a 30-Min Faculty Demo', href: 'https://calendly.com/m-laduke/30min', icon: 'fa-calendar' },
  secondaryCta: { label: 'Download NCLEX Alignment Guide', href: '#', icon: 'fa-file-arrow-down' },
};

export const outcomesData = {
  title: 'What Partner Programs Are Seeing',
  source: '',
  stats: [
    { value: '94%', label: 'Learner satisfaction across 50+ programs' },
    { value: '2.4×', label: 'Faster time-to-competency vs. traditional sim' },
    { value: '87%', label: 'Knowledge retention at 30 days' },
    { value: '38%', label: 'Reduction in clinical site dependency' },
    { value: 'Asynchronous Simulations', label: 'Train hundreds of students at the same time without the need of a proctor' },
  ],
};

export const problemsData = {
  label: 'The Reality Facing Nursing Programs',
  items: [
    {
      icon: 'fa-hospital',
      title: 'Limited Clinical Placement Opportunities',
      description:
        'Clinical placements are becoming increasingly limited, leaving many students with fewer opportunities for hands-on learning. MedVR ED provides conversational AI-driven simulations with unlimited, repeatable practice, helping learners build confidence and clinical skills before rotations.',
    },
    {
      icon: 'fa-chalkboard-user',
      title: "Faculty Shortages & Growing Workloads",
      description:
        "VR automates simulation delivery, enables independent student practice, and provides consistent feedback, reducing faculty workload while allowing educators to focus on coaching, debriefing, and meaningful learner engagement.",
    },
    {
      icon: 'fa-clock',
      title: 'Limited Access to Simulation Labs',
      description:
        'Simulation labs require costly equipment, dedicated space, and scheduling, limiting student practice opportunities and creating bottlenecks that restrict hands-on learning and skills development.',
    },
    {
      icon: 'fa-clipboard-check',
      title: 'Preparing Practice-Ready Graduates',
      description:
        'Students need experience managing complex, high-acuity cases, yet clinical exposure varies. Educators must consistently assess competency and ensure every graduate is prepared for real-world patient care.',
    },
  ],
  closingLine: 'MedVR ED was built to solve all four - without adding headcount, hardware, or complexity.',
};

export const solutionsData = {
  label: 'Built for Your Program',
  headline: 'One Platform. Multiple Healthcare Disciplines.',
  description:
    "Whether you're preparing a large nursing cohort or delivering education for a specialized allied health program, MedVR Education is designed to support your curriculum at every stage. Our immersive simulations integrate with your learning objectives, reinforce competency development, and provide consistent, standardized training experiences that help educators prepare confident, practice-ready healthcare professionals.",
  cards: [
    {
      icon: 'fa-user-graduate',
      title: 'Nursing Programs',
      subtitle: 'BSN / MSN / DNP',
      description:
        'Prepare confident, practice-ready nurses with immersive simulations that build clinical judgment, procedural competency, and decision-making through realistic, repeatable learning experiences.',
      features: [
        'Hundreds of immersive simulations covering foundational and advanced nursing skills',
        'Assign simulations by course objective or clinical competency',
        'Self-guided and instructor-led learning with automated performance assessment',
        'Learning objectives aligned with clinical education best practices',
      ],
      link: { label: 'Explore Nursing Simulations', href: '/simulation-library' },
      dark: true,
    },
    // {
    //   icon: 'fa-stethoscope',
    //   title: 'Allied Health & Emergency Care',
    //   subtitle: 'RT / EMS / Pharmacy / Surgical Technology',
    //   description:
    //     "Your learners need discipline-specific training designed for their profession-not generalized healthcare scenarios. MedVR Education delivers immersive experiences that prepare students for real clinical practice.",
    //   features: [
    //     'Dedicated simulation collections for respiratory therapy, EMS, pharmacy, and surgical technology',
    //     'Emergency medicine and prehospital scenarios based on real clinical workflows',
    //     'Interprofessional simulations that strengthen teamwork and communication',
    //     'Custom VR development and AI-powered virtual patient authoring tailored to your program',
    //   ],
    //   link: { label: 'Explore Allied Health Simulations', href: '#' },
    //   dark: true,
    // },
  ],
};

export const howItWorksData = {
  label: 'Implementation',
  headline: 'A Simple Path to Success',
  steps: [
    {
      number: '01',
      icon: 'fa-map',
      title: 'Plan Your Program',
      description:
        'Our team works with you to align MedVR Education with your curriculum, learning objectives, and implementation goals.',
    },
    {
      number: '02',
      icon: 'fa-rocket',
      title: 'Launch Your Platform',
      description:
        'Get learners up and running with VR simulations or AI-powered virtual patients. We support onboarding, LMS integration, SCORM, and Single Sign-On (SSO).',
    },
    {
      number: '03',
      icon: 'fa-chart-line',
      title: 'Train, Assess, and Grow',
      description:
        'Assign simulations, track learner performance, and review detailed analytics. Deliver instructor-led or self-guided learning while measuring competency and progress.',
    },
  ],
  footnote:
    'Average onboarding: 10 business days. No hardware required, runs on Meta Quest, desktop, or flat-screen.',
};

export const accreditationData = {
  label: 'Curriculum Alignment & Assessment',
  headline: 'Measure Competency with Confidence',
  description:
    'MedVR Education helps educators deliver standardized simulation experiences with clear learning objectives, automated assessments, and actionable learner analytics.',
  features: [
    'Learning objectives and assessment criteria included with every simulation',
    'Performance reports for formative and summative assessment',
    'Standardized evaluations across every learner',
    'Analytics that identify competency gaps and support remediation',
    'Custom VR simulations and AI-powered virtual patients tailored to your curriculum',
  ],
  link: { label: 'Support Student Competency with Actionable Insights', href: '#' },
  nclexLayers: [
    { badge: 'Layer 1', label: 'Recognize & Analyze Cues' },
    { badge: 'Layer 2', label: 'Prioritize Hypotheses' },
    { badge: 'Layer 3', label: 'Generate Solutions' },
    { badge: 'Layer 4', label: 'Evaluate Outcomes' },
  ],
  alsoAligned: ['NLN Competencies', 'QSEN KSAs', 'AACN Domains 1–10', 'Patient Safety'],
};

export const assessmentData = {
  label: 'Performance Assessment & Analytics',
  headline: 'Measure Competency with Less Administrative Work',
  description:
    'Automatically assess learner performance, identify competency gaps, and track progress with standardized analytics and actionable feedback.',
  features: [
    'Automated scoring based on learning objectives',
    'Immediate learner feedback and performance analytics',
    'Individual and cohort reporting to support remediation and competency-based education',
  ],
  link: { label: 'Turn Performance Data into Better Learning Outcomes', href: '#' },
  sampleReport: {
    scenario: 'COPD Exacerbation - O₂ Titration',
    overallScore: '8.4 / 10',
    scores: [
      { name: 'Clinical Reasoning', value: 9.0, percent: 90, color: 'green' },
      { name: 'Procedure Accuracy', value: 8.0, percent: 80, color: 'blue' },
      { name: 'Communication', value: 7.5, percent: 75, color: 'amber' },
      { name: 'Safety Protocol', value: 8.8, percent: 88, color: 'green' },
    ],
    aiFeedback:
      'Excellent cue recognition. Consider reviewing SBAR handoff - documentation was incomplete in 2 of 4 patient interactions.',
  },
};

export const testimonialsData = {
  label: 'From Our Partner Programs',
  headline: 'What Program Directors Are Saying',
  items: [
    {
      quote:
        'We were losing 3 clinical placement sites a year. MedVR Education let us maintain our student-to-hours ratio without begging hospitals for more slots. Our NCLEX pass rate went up 6 points in one year.',
      name: 'Dr. Sarah Chen',
      role: 'Director of Nursing',
      institution: 'Midwest State University',
    },
    {
      quote:
        'The AI scoring changed everything. I used to spend 12 hours a week grading simulation debriefs. Now I spend that time actually teaching.',
      name: 'James Rodriguez, MSN, RN',
      role: 'Simulation Coordinator',
      institution: 'Pacific Health Sciences College',
    },
  ],
};

export const evidenceData = {
  label: 'Peer-Reviewed Evidence',
  headline: 'Not Just a Demo. A Proven Intervention.',
  stats: [
    { value: '94%', label: 'Learner Satisfaction', source: 'Parkview Mirro Center, 2024' },
    { value: '2.4×', label: 'Faster Proficiency', source: 'vs. standard sim orientation' },
    { value: '87%', label: 'Knowledge Retention', source: '30-day follow-up assessment' },
    { value: '100%', label: 'Recommended to Peers', source: 'Post-study participant survey' },
  ],
  note: 'This isn\'t vendor marketing. The Parkview Mirro Center study was conducted independently and is available for peer review.',
  link: { label: 'Read the full published study', href: '/research' },
};

export const integrationsData = {
  label: 'Zero IT Headaches',
  headline: 'Plugs Into What You Already Use',
  description:
    "Your IT team doesn't want another platform to manage. MedVR Education connects to your LMS and identity provider in days - not months.",
  items: [
    { icon: 'fa-graduation-cap', name: 'Canvas LMS', desc: 'SCORM/xAPI with grade passback', badge: 'Supported' },
    { icon: 'fa-globe', name: 'Moodle LMS', desc: 'SCORM/xAPI with grade passback', badge: 'Supported' },
    { icon: 'fa-key', name: 'SSO / SAML', desc: 'Secure, seamless institutional access.', badge: 'Supported' },
    { icon: 'fa-book-open', name: 'Cornerstone LMS', desc: 'SCORM/xAPI with grade passback', badge: 'Supported' },
  ],
  footnote: 'Also supports HealthStream, Cornerstone, and any LMS with xAPI.',
};

export const faqData = {
  label: 'Common Questions from Faculty',
  headline: "We've Heard These Before",
  items: [
    {
      q: 'Do we need VR headsets?',
      a: 'Not always. MedVR Education offers immersive VR clinical simulations with Meta Quest and a web-based AI Authoring platform for creating and assessing virtual patient encounters, no headset required.',
    },
    {
      q: 'How long does implementation take?',
      a: 'Most programs are live in 10 business days. Our team guides you through onboarding, platform setup, integrations, and faculty training to ensure a successful launch.',
    },
    {
      q: 'Does MedVR Education support FERPA compliance?',
      a: 'Yes. MedVR Education supports institutional data privacy requirements with encryption in transit and at rest, security documentation, and applicable data privacy agreements.',
    },
    {
      q: 'Can faculty create their own scenarios?',
      a: 'Absolutely. The AI-Humans authoring tool lets any faculty member build a custom patient encounter in under 15 minutes - no coding, no IT ticket required.',
    },
    {
      q: 'What if our NCLEX objectives change?',
      a: 'We update our alignment maps within 30 days of any NCLEX test plan revision. Your curriculum mapping stays current automatically.',
    },
    {
      q: 'Can VR simulations count toward clinical hours?',
      a: 'Simulation-based education continues to play an expanding role in nursing and healthcare education, with many institutions incorporating virtual simulation as part of their clinical training strategy. MedVR Education provides immersive, competency-based learning experiences that complement traditional clinical education by giving students additional opportunities to develop clinical judgment, procedural skills, and communication in a safe, repeatable environment.',
    },
  ],
};

export const ctaData = {
  headline: "Your Students Can't Afford to Wait for a Lab Slot",
  description:
    'Book a 30-minute demo with our faculty success team. We\'ll show you how your program can go live in under two weeks.',
  primaryCta: { label: 'Book a Faculty Demo', href: 'https://calendly.com/m-laduke/30min', icon: 'fa-calendar' },
  secondaryCta: { label: 'Download the Parkview Study', href: '/research' },
};
