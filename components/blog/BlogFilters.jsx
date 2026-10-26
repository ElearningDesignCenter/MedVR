'use client';
// components/blog/BlogFilters.jsx
import { useRouter, usePathname } from 'next/navigation';
import { useTransition, useCallback } from 'react';

export default function BlogFilters({ categories, activeCategory, searchValue }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const navigate = useCallback(
    ({ search, category }) => {
      const sp = new URLSearchParams();
      if (search) sp.set('search', search);
      if (category) sp.set('category', category);
      startTransition(() => router.push(`${pathname}?${sp.toString()}`));
    },
    [router, pathname]
  );

  function handleSearch(e) {
    const value = e.target.value;
    clearTimeout(window.__blogSearchTimer);
    window.__blogSearchTimer = setTimeout(() => {
      navigate({ search: value, category: activeCategory });
    }, 400);
  }

  function handleCategory(cat) {
    navigate({ search: searchValue, category: cat === activeCategory ? '' : cat });
  }

  return (
    <div className="bf-wrap">
      <div className="bf-search-wrap">
        <svg className="bf-search-icon" viewBox="0 0 20 20" fill="none">
          <circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M13 13l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <input
          type="search"
          className="bf-search"
          placeholder="Search articles…"
          defaultValue={searchValue}
          onChange={handleSearch}
          aria-label="Search blog posts"
        />
        {isPending && <span className="bf-loading" />}
      </div>

      <div className="bf-categories" role="group" aria-label="Filter by category">
        <button
          className={`bf-pill ${!activeCategory ? 'bf-pill--active' : ''}`}
          onClick={() => handleCategory('')}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.value}
            className={`bf-pill ${activeCategory === cat.value ? 'bf-pill--active' : ''}`}
            onClick={() => handleCategory(cat.value)}
          >
            {cat.label}
          </button>
        ))}
      </div>
    </div>
  );
}
