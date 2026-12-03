/**
 * lib/mongodb/collections.js
 *
 * Typed collection accessors.
 * Import the one you need instead of repeating db('medvr').collection('…')
 * everywhere.
 *
 * Usage:
 *   import { getInquiriesCollection } from '@/lib/mongodb/collections';
 *   const col = await getInquiriesCollection();
 *   await col.insertOne({ ... });
 */

import clientPromise from './client';

const DB_NAME = 'medvr_education_web';

async function getDb() {
  const client = await clientPromise;
  return client.db(DB_NAME);
}

/** Contact / partner / demo inquiry submissions */
export async function getInquiriesCollection() {
  const db = await getDb();
  return db.collection('contactInquiries');
}

/** Simulation scenario view events (lightweight analytics) */
export async function getSimulationViewsCollection() {
  const db = await getDb();
  return db.collection('simulationViews');
}

/** Newsletter / email capture */
export async function getSubscribersCollection() {
  const db = await getDb();
  return db.collection('newsletterSubscribers');
}

/** Clinical simulation scenarios */
export async function getScenariosCollection() {
  const db = await getDb();
  return db.collection('scenarios');
}

/** Admin users (email + bcrypt password hash) */
export async function getAdminUsersCollection() {
  const db = await getDb();
  return db.collection('adminUsers');
}

/** Team members for the About Us page */
export async function getTeamCollection() {
  const db = await getDb();
  return db.collection('teamMembers');
}

/** Site settings key-value store */
export async function getSettingsCollection() {
  const db = await getDb();
  return db.collection('siteSettings');
}

/** Media assets uploaded to Cloudflare R2 */
let _mediaCol = null;
export async function getMediaCollection() {
  if (_mediaCol) return _mediaCol;
  const db = await getDb();
  _mediaCol = db.collection('media_assets');

  // Indexes — idempotent, safe to run on every cold start
  await _mediaCol.createIndex({ createdAt: -1 });
  await _mediaCol.createIndex({ type: 1, createdAt: -1 });
  await _mediaCol.createIndex({ key: 1 }, { unique: true });

  return _mediaCol;
}