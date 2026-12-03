
'use client';

import { useState } from 'react';
import Link from 'next/link';

// components/blog/BlogSidebar.jsx

export default function BlogSidebar({ categories, total }) {
  const [mobileCategory, setMobileCategory] = useState('');

  function handleSearch(e) {
    const value = e.target.value;
    clearTimeout(window.__blogSearchTimer);
    window.__blogSearchTimer = setTimeout(() => {
      window.dispatchEvent(new CustomEvent('blog-filter', { detail: { type: 'search', value } }));
    }, 400);
  }

  function handleCategory(value) {
    window.dispatchEvent(new CustomEvent('blog-filter', { detail: { type: 'category', value } }));
  }

  function handleMobileSelect(e) {
    const value = e.target.value;
    setMobileCategory(value);
    handleCategory(value);
  }

  return (
    <>
      {/* Mobile-only combined filter bar */}
      <div className="bsb-mobile-bar">
        <div className="bsb-mobile-search-wrap">
          <svg className="bsb-mobile-search-icon" viewBox="0 0 20 20" fill="none">
            <circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M13 13l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            className="bsb-mobile-search-input"
            placeholder="Search articles…"
            onChange={handleSearch}
            aria-label="Search blog posts"
          />
        </div>
        <div className="bsb-mobile-divider" />
        <div className="bsb-mobile-select-wrap">
          <select
            className="bsb-mobile-select"
            value={mobileCategory}
            onChange={handleMobileSelect}
            aria-label="Filter by category"
          >
            <option value="">All Articles ({total})</option>
            {categories.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label} ({cat.count})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Desktop sidebar */}
      <aside className="bsb-aside">
        <div className="bsb-widget">
          <h3 className="bsb-widget-title">Search</h3>
          <div className="bsb-search-wrap">
            <svg className="bsb-search-icon" viewBox="0 0 20 20" fill="none">
              <circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M13 13l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              className="bsb-search"
              placeholder="Search articles…"
              onChange={handleSearch}
              aria-label="Search blog posts"
            />
          </div>
        </div>

        <div className="bsb-widget">
          <h3 className="bsb-widget-title">Categories</h3>
          <ul className="bsb-cat-list">
            <li>
              <Link
                href="/blog"
                className="bsb-cat-btn bsb-cat-btn--active"
                id="cat-all"
              >
                <span>All Articles</span>
                <span className="bsb-cat-count">{total}</span>
              </Link>
            </li>

            {categories.map((cat) => (
              <li key={cat.value}>
                <Link
                  href={`/blog?category=${encodeURIComponent(cat.value)}`}
                  className="bsb-cat-btn"
                >
                  <span>{cat.label}</span>
                  <span className="bsb-cat-count">{cat.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </>
  );
}
