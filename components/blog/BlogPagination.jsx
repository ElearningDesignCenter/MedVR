// components/blog/BlogPagination.jsx
import Link from 'next/link';

function buildHref({ page, search, category }) {
  const sp = new URLSearchParams();
  if (page > 1) sp.set('page', String(page));
  if (search) sp.set('search', search);
  if (category) sp.set('category', category);
  const qs = sp.toString();
  return `/blog${qs ? `?${qs}` : ''}`;
}

export default function BlogPagination({ currentPage, totalPages, search, category }) {
  const getVisiblePages = () => {
    const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
    if (totalPages <= 7) return pages;
    if (currentPage <= 4) return [...pages.slice(0, 5), '…', totalPages];
    if (currentPage >= totalPages - 3) return [1, '…', ...pages.slice(totalPages - 5)];
    return [1, '…', currentPage - 1, currentPage, currentPage + 1, '…', totalPages];
  };

  return (
    <nav className="bpag-nav" aria-label="Blog pagination">
      <Link
        href={buildHref({ page: currentPage - 1, search, category })}
        className={`bpag-btn ${currentPage === 1 ? 'bpag-btn--disabled' : ''}`}
        aria-disabled={currentPage === 1}
      >
        ← Previous
      </Link>

      <div className="bpag-pages">
        {getVisiblePages().map((p, i) =>
          p === '…' ? (
            <span key={`el-${i}`} className="bpag-ellipsis">…</span>
          ) : (
            <Link
              key={p}
              href={buildHref({ page: p, search, category })}
              className={`bpag-page ${p === currentPage ? 'bpag-page--active' : ''}`}
              aria-current={p === currentPage ? 'page' : undefined}
            >
              {p}
            </Link>
          )
        )}
      </div>

      <Link
        href={buildHref({ page: currentPage + 1, search, category })}
        className={`bpag-btn ${currentPage === totalPages ? 'bpag-btn--disabled' : ''}`}
        aria-disabled={currentPage === totalPages}
      >
        Next →
      </Link>
    </nav>
  );
}