// components/blog/BlogPostSidebar.jsx
import Link from 'next/link';
import { urlFor } from '@/lib/sanity/image';

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

function getImageUrl(post) {
  if (post.coverImage?.asset) {
    return urlFor(post.coverImage).width(120).height(80).fit('crop').auto('format').url();
  }
  if (post.coverImage?.alt?.startsWith('http')) return post.coverImage.alt;
  if (typeof post.coverImage === 'string' && post.coverImage.startsWith('http')) return post.coverImage;
  return null;
}

export default function BlogPostSidebar({ related }) {
  return (
    <aside className="bps-aside">
      {related.length > 0 && (
        <div className="bps-widget">
          <h3 className="bps-widget-title">Related Articles</h3>
          <div className="bps-related">
            {related.map((post) => {
              const imgUrl = getImageUrl(post);
              const slug   = post.slug?.current ?? post.slug;
              return (
                <Link key={post._id} href={`/blog/${slug}`} className="bps-related-item">
                  <div className="bps-related-img-wrap">
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={post.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        loading="lazy"
                      />
                    ) : (
                      <div style={{ width: '100%', height: '100%', background: '#eaf5fb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <i className="fa-solid fa-image" style={{ color: '#d1d5db', fontSize: '20px' }} />
                      </div>
                    )}
                  </div>
                  <div className="bps-related-text">
                    <span className="bps-related-title">{post.title}</span>
                    <time className="bps-related-date">{formatDate(post.publishedAt)}</time>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
}