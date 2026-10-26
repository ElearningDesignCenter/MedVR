/**
 * scripts/seed-admin.mjs
 *
 * Creates the first admin user in MongoDB.
 * Run once from the project root:
 *   node scripts/seed-admin.mjs
 *
 * Change the email/password/name below before running.
 */

import { MongoClient } from 'mongodb';
import bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '..', '.env.local') });

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error('❌  MONGODB_URI not found in .env.local');
  process.exit(1);
}

/* ── Edit these before running ──────────────────────────────── */
const ADMIN_NAME     = 'Anish';
const ADMIN_EMAIL    = 'anish@elearningdesigncenter.com';
const ADMIN_PASSWORD = 'MedVR@Admin2026!';
/* ─────────────────────────────────────────────────────────────── */

async function seed() {
  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    console.log('✅  Connected to MongoDB');

    const db         = client.db('medvr_education_web');
    const collection = db.collection('adminUsers');

    const existing = await collection.findOne({ email: ADMIN_EMAIL });
    if (existing) {
      console.log(`⚠️   Admin user already exists: ${ADMIN_EMAIL}`);
      return;
    }

    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);

    await collection.insertOne({
      name:         ADMIN_NAME,
      email:        ADMIN_EMAIL.toLowerCase(),
      passwordHash,
      role:         'admin',
      createdAt:    new Date(),
    });

    await collection.createIndex({ email: 1 }, { unique: true });

    console.log(`✅  Admin user created: ${ADMIN_EMAIL}`);
    console.log(`    Password: ${ADMIN_PASSWORD}`);
    console.log('\n   You can now log in at http://localhost:3000/admin/login');

  } catch (err) {
    console.error('❌  Seed failed:', err);
    process.exit(1);
  } finally {
    await client.close();
  }
}

seed();