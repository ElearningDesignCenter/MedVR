// components/blog/BlogPostHero.jsx
import Image from 'next/image';
import Link from 'next/link';
import { urlFor } from '@/lib/sanity/image';

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    day: 'numeric', month: 'long', year: 'numeric',
  });
}

export default function BlogPostHero({ post }) {
  const categoryLabel = post.category?.title ?? '';
  const categorySlug  = post.category?.slug?.current ?? '';
  const authorName    = post.author?.name ?? 'MedVR Ed';

  const imageUrl = post.coverImage?.asset
    ? urlFor(post.coverImage).width(1600).auto('format').url()
    : post.coverImage?.alt?.startsWith('http')
      ? post.coverImage.alt
      : post.coverImage ?? null;

  return (
    <section className="bph-section">
      {imageUrl && (
        <div className="bph-image-wrap">
          <Image
            src={imageUrl}
            alt={post.coverImage?.alt ?? post.title}
            fill className="bph-image" priority
          />
          <div className="bph-overlay" />
        </div>
      )}
      <div className="bph-inner">
        <div className="bph-breadcrumb">
          <Link href="/blog">Blog</Link>
          <span>›</span>
          {categoryLabel && (
            <>
              <Link href={`/blog?category=${categorySlug}`}>{categoryLabel}</Link>
              <span>›</span>
            </>
          )}
          <span className="bph-breadcrumb-current">{post.title}</span>
        </div>

        {categoryLabel && (
          <Link href={`/blog?category=${categorySlug}`} className="bph-category">
            {categoryLabel}
          </Link>
        )}

        <h1 className="bph-title">{post.title}</h1>

        <div className="bph-meta">
          <div className="bph-avatar">
            {post.author?.photo?.asset ? (
              <Image
                src={urlFor(post.author.photo).width(48).height(48).url()}
                alt={authorName}
                width={48} height={48}
                style={{ borderRadius: '50%', objectFit: 'cover' }}
              />
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
              </svg>
            )}
          </div>
          <div>
            <span className="bph-author">{authorName}</span>
            <time className="bph-date" dateTime={post.publishedAt}>
              {formatDate(post.publishedAt)}
            </time>
          </div>
        </div>
      </div>
    </section>
  );
}