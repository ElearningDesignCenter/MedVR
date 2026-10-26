'use client';
// components/blog/BlogListing.jsx
import { useState, useEffect, useRef, useCallback } from 'react';
import BlogCard from './BlogCard';

const PER_PAGE = 9;

export default function BlogListing({ allPosts }) {
  const [search, setSearch]       = useState('');
  const [category, setCategory]   = useState('');
  const [visibleCount, setVisibleCount] = useState(PER_PAGE);
  const loaderRef = useRef(null);

  // Normalise slug - Sanity returns { current: '...' }, legacy is a plain string
  function getSlug(post) {
    return post.slug?.current ?? post.slug ?? '';
  }
  function getCategorySlug(post) {
    return post.category?.slug?.current ?? post.category ?? '';
  }

  const filtered = allPosts.filter((p) => {
    const matchCat    = !category || getCategorySlug(p) === category;
    const matchSearch = !search   ||
      p.title?.toLowerCase().includes(search.toLowerCase()) ||
      p.excerpt?.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const visible = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  useEffect(() => { setVisibleCount(PER_PAGE); }, [search, category]);

  useEffect(() => {
    function onFilter(e) {
      if (e.detail.type === 'search')   setSearch(e.detail.value);
      if (e.detail.type === 'category') setCategory(e.detail.value);
    }
    window.addEventListener('blog-filter', onFilter);
    return () => window.removeEventListener('blog-filter', onFilter);
  }, []);

  const loadMore = useCallback(() => {
    setVisibleCount((c) => c + PER_PAGE);
  }, []);

  useEffect(() => {
    const el = loaderRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting && hasMore) loadMore(); },
      { rootMargin: '200px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, loadMore]);

  if (filtered.length === 0) {
    return (
      <div className="bg-empty">
        <div className="bg-empty-icon">🔍</div>
        <h3 className="bg-empty-title">No articles found</h3>
        <p className="bg-empty-body">
          {search
            ? `No results for "${search}"${category ? ' in this category' : ''}. Try different keywords.`
            : 'No articles in this category yet.'}
        </p>
      </div>
    );
  }

  return (
    <div>
      <p className="bg-count">
        {filtered.length} {filtered.length === 1 ? 'article' : 'articles'}
        {search    && <> matching <strong>"{search}"</strong></>}
        {category  && !search && <> in <strong>{category.replace(/-/g, ' ')}</strong></>}
      </p>

      <div className="bg-grid">
        {visible.map((post) => (
          <BlogCard key={post._id ?? post.id} post={post} />
        ))}
      </div>

      <div ref={loaderRef} className="bg-loader">
        {hasMore && (
          <div className="bg-loader-spinner">
            <span /><span /><span />
          </div>
        )}
      </div>
    </div>
  );
}
