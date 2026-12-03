/**
 * lib/mongodb/client.js
 *
 * Singleton MongoClient for Next.js.
 *
 * In development, Next.js hot-reloads modules constantly. Without caching
 * the client on `global`, every reload would open a new connection pool and
 * quickly exhaust the Atlas free-tier limit of 500 connections.
 *
 * The URI is checked when a caller awaits the client, so a missing variable
 * rejects that request instead of crashing module initialization. Callers
 * that can render without the database (for example site settings) catch it.
 *
 * Usage:
 *   import clientPromise from '@/lib/mongodb/client';
 *   const client = await clientPromise;
 *   const db = client.db('medvr_education_web');
 */

import { MongoClient, ServerApiVersion } from 'mongodb';

const options = {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
  serverSelectionTimeoutMS: 15000,
  connectTimeoutMS: 15000,
  socketTimeoutMS: 30000,
};

function connect() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    return Promise.reject(
      new Error('Please define the MONGODB_URI environment variable in .env.local'),
    );
  }

  // Cache on globalThis in BOTH dev and production
  if (!globalThis._mongoClientPromise) {
    const client = new MongoClient(uri, options);
    globalThis._mongoClientPromise = client.connect();
    globalThis._mongoClientPromise.catch(() => {
      globalThis._mongoClientPromise = null; // reset on failure so next request retries
    });
  }

  return globalThis._mongoClientPromise;
}

const clientPromise = connect();
clientPromise.catch(() => {});

export default clientPromise;