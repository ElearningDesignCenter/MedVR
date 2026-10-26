/**
 * lib/getSettings.js
 *
 * Fetches site settings from MongoDB for use in Server Components.
 * Falls back to defaults if a setting is not configured yet.
 */

import { getSettingsCollection } from '@/lib/mongodb/collections';

const DEFAULTS = {
  phone:           '+1 (555) 000-0000',
  email:           'support@medvr.education',
  address:         '3750 Market Street, Philadelphia',
  cta_headline:    'Ready to See MedVR ED in Action?',
  cta_subtext:     'Book a 30-minute demo with our faculty success team and see the full platform firsthand.',
  cta_btn_label:   'Book a Demo',
  cta_btn_url:     'https://calendly.com/m-laduke/30min',
  social_linkedin:  'https://www.linkedin.com/company/medvreducation/',
  social_twitter:   '',
  social_youtube:   '',
  social_instagram: '',
  seo_title:        'MedVR Education | XR Healthcare Simulation',
  seo_description:  "World's largest XR healthcare simulation library.",
};

export async function getSettings() {
  try {
    const collection = await getSettingsCollection();
    const docs       = await collection.find().toArray();
    const fromDb     = {};
    docs.forEach(({ key, value }) => { fromDb[key] = value; });
    // Merge DB values over defaults
    return { ...DEFAULTS, ...fromDb };
  } catch {
    // If DB is unavailable, return defaults so the site doesn't break
    return DEFAULTS;
  }
}