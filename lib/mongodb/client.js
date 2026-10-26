/**
 * lib/mongodb/client.js
 *
 * Singleton MongoClient for Next.js.
 *
 * In development, Next.js hot-reloads modules constantly. Without caching
 * the client on `global`, every reload would open a new connection pool and
 * quickly exhaust the Atlas free-tier limit of 500 connections.
 *
 * Usage:
 *   import clientPromise from '@/lib/mongodb/client';
 *   const client = await clientPromise;
 *   const db = client.db('medvr_education_web');
 */

import { MongoClient, ServerApiVersion } from 'mongodb';

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error(
    'Please define the MONGODB_URI environment variable in .env.local'
  );
}

const options = {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
};

let clientPromise;

if (process.env.NODE_ENV === 'development') {
  // In development, use a global variable so the MongoClient is not
  // re-created on every hot reload.
  if (!global._mongoClientPromise) {
    const client = new MongoClient(uri, options);
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  // In production, create a fresh client per serverless invocation lifecycle.
  const client = new MongoClient(uri, options);
  clientPromise = client.connect();
}

export default clientPromise;
