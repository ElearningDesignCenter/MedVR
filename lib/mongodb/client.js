/**
 * lib/mongodb/client.js
 *
 * Singleton MongoClient for Next.js on Vercel.
 *
 * - Cached on globalThis so hot reloads and every route inside one function
 *   instance share a single connection pool.
 * - On Vercel, the client is registered with attachDatabasePool() so idle
 *   connections are closed before Vercel suspends the instance, instead of
 *   being left open until Atlas times them out.
 * - Small pool, no idle minimum: a serverless instance serves few concurrent
 *   requests, and every instance's pool adds to the cluster's total.
 * - If connecting fails, the cache is cleared so the next request retries.
 *
 * Requires: npm install @vercel/functions
 *
 * Usage (both work):
 *   import clientPromise from '@/lib/mongodb/client';
 *   const client = await clientPromise;
 *
 *   import { getClient } from '@/lib/mongodb/client';
 *   const client = await getClient();
 */

import { MongoClient, ServerApiVersion } from 'mongodb';
import { attachDatabasePool } from '@vercel/functions';

const options = {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
  maxPoolSize: 5,          // per instance; plenty for one function instance
  minPoolSize: 0,          // don't hold idle connections open per node
  maxIdleTimeMS: 10000,    // close pool connections idle for 10 s
  serverSelectionTimeoutMS: 15000,
  connectTimeoutMS: 15000,
  socketTimeoutMS: 30000,
  retryReads: true,
  retryWrites: true,
  appName: 'medvr-website', // shows up in Atlas so you can tell this app's connections apart
};

const cache = globalThis._mongo ?? (globalThis._mongo = { promise: null });

export function getClient() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    return Promise.reject(
      new Error('Please define the MONGODB_URI environment variable in .env.local'),
    );
  }

  if (!cache.promise) {
    const client = new MongoClient(uri, options);

    if (process.env.VERCEL) {
      attachDatabasePool(client);
    }

    cache.promise = client.connect().catch((err) => {
      cache.promise = null; // next caller retries instead of reusing the failure
      throw err;
    });
  }
  return cache.promise;
}

/**
 * Backwards-compatible default export: behaves like a promise for
 * `await`, `.then`, `.catch` and `.finally`, but re-resolves through
 * getClient() each time.
 */
const clientPromise = {
  then: (onFulfilled, onRejected) => getClient().then(onFulfilled, onRejected),
  catch: (onRejected) => getClient().catch(onRejected),
  finally: (onFinally) => getClient().finally(onFinally),
};

export default clientPromise;
