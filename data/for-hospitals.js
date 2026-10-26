/* ============================================================
   MedVR Education: For Hospitals
   data/for-hospitals.js
   ============================================================ */

export const heroData = {
  eyebrow: 'For Hospitals and Health Systems',
  headline: 'Standardize Clinical Skills.',
  headlineAccent: 'Accelerate Workforce Readiness.',
  description:
    'Give Your Clinical Educators More Time to Teach. MedVR gives every nurse unlimited practice across 200+ immersive clinical scenarios while extending the reach of your education team. Less simulation setup. Less scheduling. More time for coaching, mentoring, and competency assessment.',
  primaryCta: { label: 'Book a Demo', href: 'https://calendly.com/m-laduke/30min', icon: 'fa-calendar' },
};

export const outcomesData = {
  title: 'What Partner Health Systems Are Seeing',
  source: 'Parkview Mirro Center for Research and Innovation, peer-reviewed 2024',
  stats: [
    { value: '2.4x', label: 'Faster time-to-competency for new hires' },
    { value: '94%',  label: 'Learner satisfaction across all roles' },
    { value: '87%',  label: 'Knowledge retention at 30-day follow-up' },
    { value: '40%',  label: 'Reduction in orientation time reported' },
  ],
};

export const problemsData = {
  label: 'Give Your Clinical Educators the Tools to Do More.',
  items: [
    {
      icon: 'fa-user-shield',
      title: 'Build Clinical Confidence from Day One',
      description:
        'Give new clinicians the opportunity to develop and reinforce essential skills through immersive, repeatable practice. Standardized training helps support competency, confidence, and a smoother transition into clinical practice.',
    },
    {
      icon: 'fa-graduation-cap',
      title: 'Enhance Your Existing Onboarding Program',
      description:
        'Complement classroom instruction, simulation labs, and preceptorships with immersive VR training that gives every clinician additional opportunities to practice critical skills in a safe, standardized environment.',
    },
    {
      icon: 'fa-clipboard-check',
      title: 'Competency Validation Made Consistent',
      description:
        'Support annual competency checks, specialty cross-training, and Joint Commission readiness with standardized assessments and centralized reporting. Give educators clear performance data to confidently demonstrate clinical competency.',
    },
  ],
  closingLine: 'MedVR Ed was built to support clinical educators by expanding training capacity, increasing practice opportunities, and standardizing learning across your organization.',
};

export const solutionsData = {
  label: 'Built for Your Workforce Challenges',
  headline: 'One Platform. From Onboarding to Annual Competency.',
  description:
    "Whether you're onboarding 50 new graduates each quarter or cross-training ICU nurses on a new protocol, MedVR adapts to your clinical education program, supporting onboarding, competency validation, and ongoing workforce development. Give your educators the flexibility to deliver consistent, engaging training across your organization while helping learners build confidence, reinforce clinical skills, and prepare for real-world patient care. From onboarding new graduates to validating competencies and supporting experienced clinicians, MedVR provides a scalable approach to clinical education that grows with your workforce and evolving training needs.",
  cards: [
    // {
    //   icon: 'fa-user-nurse',
    //   title: 'New Hire Onboarding and Residency',
    //   subtitle: 'New Grads / Transition to Practice / Residency',
    //   description:
    //     'Give every new clinician the opportunity to build confidence through immersive, repeatable practice that complements your residency and transition-to-practice program. MedVR reinforces clinical skills, supports preceptor-led learning, and helps standardize onboarding across every cohort.',
    //   features: [
    //     'Structured onboarding pathways aligned with your unit-specific competencies',
    //     'Independent practice with high-acuity scenarios before precepted clinical shifts',
    //     'AI-powered performance feedback that complements educator and preceptor evaluations',
    //     'Track learner progress from orientation through the first year with centralized reporting',
    //   ],
    //   link: { label: 'See how institutions are using MedVR Ed', href: '#' },
    //   dark: false,
    // },
    {
      icon: 'fa-certificate',
      title: 'Continuing Education and Competency',
      subtitle: 'Annual Validation / Cross-Training / Specialty',
      description:
        'Support annual competency validation, specialty education, and cross-training with immersive, standardized learning experiences. MedVR Education provides flexible practice opportunities, objective performance data, and centralized reporting to help clinical educators document competency.',
      features: [
        'Annual competency validation scenarios for medical-surgical, ICU, Emergency Department, and perioperative care',
        'Cross-training modules for float pool staff and unit transfers',
        'Specialty learning collections including critical care, emergency medicine, oncology, and surgical services',
        'Centralized reporting and performance analytics to support accreditation, compliance, and competency documentation',
      ],
      link: { label: 'Explore Continuing Education Solutions', href: '#' },
      dark: true,
    },
  ],
};

export const howItWorksData = {
  label: 'Implementation',
  headline: 'Deployed Across Your System in Weeks, Not Months',
  steps: [
    {
      number: '01',
      icon: 'fa-list-check',
      title: 'Choose the Training That Fits Your Program',
      description:
        'Select from MedVR Education\'s library of 200+ immersive clinical scenarios to align with your unit-specific competencies, residency milestones, annual competency requirements, and continuing education goals.',
    },
    {
      number: '02',
      icon: 'fa-rocket',
      title: 'Launch Through Your Existing Systems',
      description:
        'Provide learners with seamless access through your LMS, SSO, or the MedVR Education platform. SSO can be integrated with the MedVR Education XR Platform, while VR simulations use the secure username and PIN provided during implementation.',
    },
    {
      number: '03',
      icon: 'fa-chart-line',
      title: 'Review Performance and Support Learners',
      description:
        'Educators gain access to performance analytics, AI-assisted feedback, and competency reports that help identify strengths and learning opportunities. Use objective insights to guide coaching, mentoring, and competency validation.',
    },
  ],
  footnote:
    'Average deployment: 3 to 4 weeks for a single facility. Multi-site rollouts phased over 6 to 8 weeks with dedicated project management.',
};

export const roiData = {
  label: 'Workforce ROI',
  headline: 'Demonstrate the Value of Every Training Dollar',
  description:
    'MedVR Education helps healthcare organizations deliver consistent, scalable clinical education while maximizing educator time and expanding access to high-quality skills practice. Standardized training, objective performance data, and flexible learning help support workforce readiness and long-term operational efficiency.',
  features: [
    'Standardize onboarding and competency training across departments and locations',
    'Expand practice opportunities without increasing simulation lab utilization',
    'Support more learners with the same clinical education team',
    'Measure learner performance with objective analytics and centralized reporting',
  ],
  calculator: {
    title: 'Workforce Impact: Built to Improve Training Efficiency',
    rows: [
      { metric: 'Limited opportunities for independent practice', before: 'Traditional', after: 'Unlimited, repeatable VR practice' },
      { metric: 'Inconsistent competency validation',            before: 'Traditional', after: 'Standardized assessments and metrics' },
      { metric: 'Educator time spent coordinating practice',     before: 'Traditional', after: 'More time for coaching and development' },
      { metric: 'Skills practice limited by lab availability',   before: 'Traditional', after: 'Training available anytime, anywhere' },
      { metric: 'Manual competency documentation',               before: 'Traditional', after: 'Centralized reporting and analytics' },
    ],
    bottomLine: 'Results will vary based on each organization\'s implementation, training goals, and existing education program.',
    source: '',
  },
};

export const assessmentData = {
  label: 'Performance Reporting',
  headline: 'Objective Performance Data for Every Simulation',
  description:
    'Every simulation generates a detailed performance report as soon as a learner finishes. Educators can review completed, incorrect, incomplete, and missed steps, along with the full conversation between the learner and the virtual patient, to support meaningful debriefing and competency validation.',
  features: [
    'Detailed tracking of completed, incorrect, incomplete, and missed procedural steps',
    'Full transcript of learner-to-patient communication for educator review',
    'Performance reports that support coaching, competency validation, and remediation',
    'Centralized learner analytics to monitor progress across individuals, cohorts, and departments',
  ],
  link: { label: 'View a Sample Performance Report', href: '#' },
  sampleReport: {
    scenario: 'Sepsis Early Recognition: RRT Activation',
    overallScore: '7.8 / 10',
    scores: [
      { name: 'Clinical Reasoning',  value: 8.5, percent: 85, color: 'green' },
      { name: 'Procedure Accuracy',  value: 7.8, percent: 78, color: 'blue'  },
      { name: 'Communication',       value: 6.9, percent: 69, color: 'amber' },
      { name: 'Safety Protocol',     value: 8.2, percent: 82, color: 'green' },
    ],
    aiFeedback:
      'Strong early recognition of sepsis indicators. SBAR handoff to the rapid response team was incomplete. Practice structuring the Situation and Background segments before the next attempt.',
  },
};

export const evidenceData = {
  label: 'Peer-Reviewed Evidence',
  headline: 'Clinically Validated. Not Just Vendor-Tested.',
  stats: [
    { value: '94%',  label: 'Learner Satisfaction',  source: 'Parkview Mirro Center, 2024' },
    { value: '2.4x', label: 'Faster Proficiency',    source: 'vs. standard orientation' },
    { value: '87%',  label: 'Knowledge Retention',   source: '30-day follow-up assessment' },
    { value: '100%', label: 'Recommended to Peers',  source: 'Post-study participant survey' },
  ],
  note: 'The Parkview Mirro Center study was conducted independently at a working hospital system. Full methodology and results are available for review.',
  link: { label: 'Read the full published study', href: 'https://medvr.education/medvr-ed-partners-with-parkview-mirro-center-for-research-and-innovation/' },
};

export const integrationsData = {
  label: 'Fits Your Existing Infrastructure',
  headline: 'Plugs Into What You Already Use',
  description:
    "Your IT team doesn't want another platform to manage. MedVR Education connects to your LMS and identity provider in days - not months.",
  items: [
    { icon: 'fa-graduation-cap', name: 'Canvas LMS', desc: 'SCORM/xAPI with grade passback', badge: 'Supported' },
    { icon: 'fa-globe', name: 'Moodle LMS', desc: 'SCORM/xAPI with grade passback', badge: 'Supported' },
    { icon: 'fa-key', name: 'SSO / SAML', desc: 'Secure, seamless institutional access.', badge: 'Supported' },
    { icon: 'fa-book-open', name: 'Cornerstone LMS', desc: 'SCORM/xAPI with grade passback', badge: 'Supported' },
  ],
  footnote: 'Also supports Canvas, Blackboard, Moodle, and direct portal access for systems without an LMS.',
};

export const faqData = {
  label: 'Questions from Clinical Leaders',
  headline: 'What CNOs and Educators Ask Us',
  items: [
    {
      q: 'Do we need to buy VR headsets for the whole staff?',
      a: 'No. Every simulation runs on desktop, laptop, and flat-screen. VR headsets like Meta Quest are optional for an immersive experience but are not required to get full value.',
    },
    {
      q: 'How long does a system-wide deployment take?',
      a: 'Single facility: 3 to 4 weeks. Multi-site health system: 6 to 8 weeks with phased rollout and dedicated project management. We handle the integration, competency mapping, and educator training.',
    },
    {
      q: 'Does this integrate with HealthStream?',
      a: 'Yes. MedVR Education supports SCORM/xAPI integration with completion tracking and grade passback. Training records can sync with HealthStream, while learners access VR simulations using their MedVR Education credentials.',
    },
    {
      q: 'How does this work for annual competency validation?',
      a: 'Nurses complete assigned scenarios on their own schedule. Each session generates a scored debrief that maps to your competency framework. Managers see a real-time dashboard of who is complete and who needs follow-up.',
    },
    {
      q: 'Is patient data involved?',
      a: 'No. MedVR uses simulated patient scenarios only. No real patient data enters the platform. All staff data is encrypted.',
    },
    {
      q: 'Can we build custom scenarios for our protocols?',
      a: 'Yes. The AI-Humans authoring tool lets any clinical educator build a custom patient encounter in under 15 minutes, mapped to your specific unit protocols, patient populations, and competency requirements.',
    },
  ],
};

export const ctaData = {
  headline: 'Ready to Expand Your Clinical Education Program?',
  description:
    'Book a demo with our clinical success team and see how MedVR Education can support your workforce readiness goals.',
  primaryCta: { label: 'Book a Demo', href: 'https://calendly.com/m-laduke/30min', icon: 'fa-calendar' },
};