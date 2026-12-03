/**
 * lib/r2.js
 */

import { S3Client, DeleteObjectCommand, ListObjectsV2Command, HeadObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { PutObjectCommand } from '@aws-sdk/client-s3';

function getR2Client() {
  const accountId = process.env.R2_ACCOUNT_ID;
  if (!accountId) throw new Error('R2_ACCOUNT_ID is not set');

  return new S3Client({
    region: 'auto',
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
    },
  });
}

export async function createPresignedPutUrl(key, contentType, contentLength) {
  const client = getR2Client();
  const bucket = process.env.R2_BUCKET_NAME;
  if (!bucket) throw new Error('R2_BUCKET_NAME is not set');

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: contentType,
    ContentLength: contentLength,
  });

  return getSignedUrl(client, command, { expiresIn: 900 });
}

export async function deleteR2Object(key) {
  const client = getR2Client();
  const bucket = process.env.R2_BUCKET_NAME;
  if (!bucket) throw new Error('R2_BUCKET_NAME is not set');

  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}

export function publicUrl(key) {
  const base = process.env.R2_PUBLIC_URL?.replace(/\/$/, '');
  if (!base) throw new Error('R2_PUBLIC_URL is not set');
  return `${base}/${key}`;
}

/**
 * List all objects in the R2 bucket, sorted by LastModified descending.
 * Paginates automatically through all objects.
 *
 * @param {{ type?: 'image'|'video'|'all', limit?: number, cursor?: string }} opts
 * @returns {Promise<{ assets: object[], nextCursor: string|null }>}
 */
export async function listR2Objects({ type = 'all', limit = 50, cursor = null } = {}) {
  const client = getR2Client();
  const bucket = process.env.R2_BUCKET_NAME;
  if (!bucket) throw new Error('R2_BUCKET_NAME is not set');
  const base = process.env.R2_PUBLIC_URL?.replace(/\/$/, '');

  const IMAGE_EXTS = new Set(['jpg','jpeg','png','webp','svg','gif']);
  const VIDEO_EXTS = new Set(['mp4','webm']);

  // Collect all objects (R2 returns max 1000 per page)
  let allObjects = [];
  let continuationToken = undefined;

  do {
    const cmd = new ListObjectsV2Command({
      Bucket: bucket,
      MaxKeys: 1000,
      ContinuationToken: continuationToken,
    });
    const res = await client.send(cmd);
    if (res.Contents) allObjects.push(...res.Contents);
    continuationToken = res.IsTruncated ? res.NextContinuationToken : undefined;
  } while (continuationToken);

  // Sort newest first
  allObjects.sort((a, b) => new Date(b.LastModified) - new Date(a.LastModified));

  // Determine file type from extension
  function getType(key) {
    const ext = key.split('.').pop()?.toLowerCase();
    if (IMAGE_EXTS.has(ext)) return 'image';
    if (VIDEO_EXTS.has(ext)) return 'video';
    return 'other';
  }

  // Filter by type
  if (type !== 'all') {
    allObjects = allObjects.filter(o => getType(o.Key) === type);
  }

  // Cursor-based pagination (cursor = key of last item on previous page)
  let startIdx = 0;
  if (cursor) {
    const idx = allObjects.findIndex(o => o.Key === cursor);
    if (idx !== -1) startIdx = idx + 1;
  }

  const page = allObjects.slice(startIdx, startIdx + limit);
  const nextCursor = page.length === limit && startIdx + limit < allObjects.length
    ? page[page.length - 1].Key
    : null;

  const assets = page.map(o => {
    const filename = o.Key.split('/').pop();
    // Strip uuid prefix if present (e.g. "abc123-photo.jpg" → "photo.jpg")
    const originalName = filename.replace(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-/, '');
    return {
      key: o.Key,
      url: `${base}/${o.Key}`,
      type: getType(o.Key),
      size: o.Size,
      originalName,
      createdAt: o.LastModified,
    };
  });

  return { assets, nextCursor, total: allObjects.length };
}