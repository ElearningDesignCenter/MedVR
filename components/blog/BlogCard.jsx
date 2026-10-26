// components/blog/BlogCard.jsx
import Link from 'next/link';
import Image from 'next/image';
import { urlFor } from '@/lib/sanity/image';

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    day: 'numeric', month: 'long', year: 'numeric',
  });
}

export default function BlogCard({ post, featured = false }) {
  const slug        = post.slug?.current ?? post.slug;
  const categoryLabel = post.category?.title ?? '';
  const categorySlug  = post.category?.slug?.current ?? '';
  const authorName    = post.author?.name ?? 'MedVR Ed';

  // Support both Sanity image refs and legacy plain URLs
  // Support: Sanity CDN asset, WP migration URL (stored in alt), or plain URL
  const imageUrl = post.coverImage?.asset
    ? urlFor(post.coverImage).width(800).auto('format').url()
    : post.coverImage?.alt?.startsWith('http')
      ? post.coverImage.alt
      : post.coverImage ?? null;

  return (
    <article className={`bc-card ${featured ? 'bc-card--featured' : ''}`}>
      <Link href={`/blog/${slug}`} className="bc-image-wrap" tabIndex={-1} aria-hidden>
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={post.coverImage?.alt ?? post.title}
            fill
            className="bc-image"
            sizes={featured ? '(max-width:768px) 100vw, 60vw' : '(max-width:768px) 100vw, 33vw'}
          />
        ) : (
          <div className="bc-image-placeholder">🩺</div>
        )}
        {categoryLabel && (
          <span className="bc-category">{categoryLabel}</span>
        )}
      </Link>

      <div className="bc-body">
        <div className="bc-meta">
          <span className="bc-author">{authorName}</span>
          <span className="bc-dot">·</span>
          <time className="bc-date" dateTime={post.publishedAt}>
            {formatDate(post.publishedAt)}
          </time>
        </div>
        <h2 className="bc-title">
          <Link href={`/blog/${slug}`}>{post.title}</Link>
        </h2>
        <p className="bc-excerpt">{post.excerpt}</p>
        <Link href={`/blog/${slug}`} className="bc-cta">Read article →</Link>
      </div>
    </article>
  );
}