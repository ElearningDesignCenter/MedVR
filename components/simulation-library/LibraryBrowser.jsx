'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { categories, categoryToneMap } from '@/data/simulation-library';

const ITEMS_PER_PAGE = 9;

export default function LibraryBrowser({ categoriesWithCounts, total: initialTotal, initialScenarios, initialPage, initialTotalPages }) {

  const router = useRouter();
const searchParams = useSearchParams();

const [activeCategory, setActiveCategory] = useState(() => searchParams.get('category') || 'all');
const [search, setSearch] = useState(() => searchParams.get('search') || '');
const [difficulty, setDifficulty] = useState(() => searchParams.get('difficulty') || 'all');
const [currentPage, setCurrentPage] = useState(() => {
  const p = parseInt(searchParams.get('page') || '1', 10);
  return isNaN(p) || p < 1 ? 1 : p;
});

  const [total, setTotal] = useState(initialTotal || 0);
 const [scenarios, setScenarios] = useState(initialScenarios || []);
  const [totalPages, setTotalPages] = useState(initialTotalPages || 1);
  const [loading, setLoading] = useState(!initialScenarios);
  const [error, setError] = useState(null);

  // Skip the first fetchScenarios call when SSR data is already present
  const isFirstRender = useRef(true);

  // Use real counts if passed, otherwise fall back to static
  const sidebarCategories = categoriesWithCounts || categories;

  // Helper: get display label for a category id
  const getCategoryLabel = (categoryId) => {
    if (!categoryId) return '';
    const found = sidebarCategories.find((c) => c.id === categoryId);
    if (found) return found.label;
    // Fallback: capitalise each word of the id
    return categoryId.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const fetchScenarios = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        category: activeCategory,
        difficulty,
        search,
        page: currentPage,
        limit: ITEMS_PER_PAGE,
      });
      const res = await fetch(`/api/scenarios?${params}`);
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setScenarios(data.scenarios);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch (err) {
      setError('Failed to load scenarios. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [activeCategory, difficulty, search, currentPage]);

  useEffect(() => {
    if (isFirstRender.current && initialScenarios?.length) {
      isFirstRender.current = false;
      return;
    }
    isFirstRender.current = false;
    fetchScenarios();
  }, [fetchScenarios]);

 const buildQueryString = useCallback((cat, diff, q, page) => {
  const params = new URLSearchParams();
  if (page > 1) params.set('page', String(page));
  if (cat !== 'all') params.set('category', cat);
  if (diff !== 'all') params.set('difficulty', diff);
  if (q) params.set('search', q);
  return params.toString();
}, []);

const prevFilters = useRef({ activeCategory, difficulty, search });

useEffect(() => {
  const qs = buildQueryString(activeCategory, difficulty, search, currentPage);
  const url = qs ? `/simulation-library?${qs}` : '/simulation-library';

  const prev = prevFilters.current;
  const categoryChanged = prev.activeCategory !== activeCategory;

  if (categoryChanged) {
    router.push(url, { scroll: false });
  } else {
    router.replace(url, { scroll: false });
  }
}, [activeCategory, difficulty, search, currentPage, buildQueryString, router]);

useEffect(() => {
  const cat = searchParams.get('category') || 'all';
  const diff = searchParams.get('difficulty') || 'all';
  const q = searchParams.get('search') || '';
  const p = parseInt(searchParams.get('page') || '1', 10);
  const page = isNaN(p) || p < 1 ? 1 : p;

  setActiveCategory(cat);
  setDifficulty(diff);
  setSearch(q);
  setCurrentPage(page);
}, [searchParams]);

  const changePage = (page) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    setCurrentPage(page);
    requestAnimationFrame(() => {
      document.querySelector('.lib-main')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const getPageNumbers = () => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (currentPage <= 4) return [1, 2, 3, 4, 5, 'ellipsis-right', totalPages];
    if (currentPage >= totalPages - 3) return [1, 'ellipsis-left', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    return [1, 'ellipsis-left', currentPage - 1, currentPage, currentPage + 1, 'ellipsis-right', totalPages];
  };

const getPageHref = (page) => {
  const qs = buildQueryString(activeCategory, difficulty, search, page);
  return qs ? `/simulation-library?${qs}` : '/simulation-library';
};

  const start = (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const end = Math.min(currentPage * ITEMS_PER_PAGE, total);

  return (
    <div className="lib-layout">

      {/* ── SIDEBAR ── */}
      <aside className="lib-sidebar">
        <div className="lib-sidebar-title">Browse by Category</div>
        <nav className="lib-cat-list" aria-label="Scenario categories">
          {sidebarCategories.map((cat) => {
            const tone = categoryToneMap[cat.tone] ?? categoryToneMap.navy;
            return (
              <Link
                key={cat.id}
                href={
                  cat.id === 'all'
                    ? '/simulation-library'
                    : `/simulation-library?category=${encodeURIComponent(cat.id)}`
                }
                className={`lib-cat-btn${activeCategory === cat.id ? ' active' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                <span className="lib-cat-icon" style={{ background: tone.bg, color: tone.color }}>
                  <i className={`fa-solid ${cat.icon}`} />
                </span>
                <span>{cat.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* ── MAIN ── */}
      <main className="lib-main">

        {/* Mobile-only combined filter bar (search + category select) */}
        <div className="lib-mobile-bar">
          <div className="lib-mobile-search-wrap">
            <svg className="lib-mobile-search-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M13 13l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              className="lib-mobile-search-input"
              placeholder="Search scenarios, skills, or conditions…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search scenarios"
            />
          </div>
          <div className="lib-mobile-divider" />
          <div className="lib-mobile-select-wrap">
            <select
              className="lib-mobile-select"
              value={activeCategory}
              onChange={(e) => setActiveCategory(e.target.value)}
              aria-label="Filter by category"
            >
              {sidebarCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label} ({cat.count})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Desktop toolbar — search hidden on mobile via CSS */}
        <div className="lib-toolbar">
          <div className="lib-search-wrap">
            <i className="fa-solid fa-magnifying-glass" />
            <input
              className="lib-search"
              type="search"
              placeholder="Search scenarios, skills, or conditions…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search scenarios"
            />
          </div>
        </div>

        {!loading && !error && (
          <p className="lib-results-count">
            Showing <strong>{total === 0 ? 0 : start}–{end}</strong> of <strong>{total}</strong> scenarios
            {activeCategory !== 'all' && (
              <> in <strong>{sidebarCategories.find((c) => c.id === activeCategory)?.label}</strong></>
            )}
          </p>
        )}

        {loading && (
          <div className="lib-loading">
            <i className="fa-solid fa-spinner fa-spin" />
            <span>Loading scenarios…</span>
          </div>
        )}

        {error && !loading && (
          <div className="lib-error">
            <i className="fa-solid fa-circle-exclamation" />
            <p>{error}</p>
            <button className="btn btn-blue" onClick={fetchScenarios}>Try Again</button>
          </div>
        )}

        {!loading && !error && (
          <div className="scenario-grid">
            {scenarios.length === 0 ? (
              <div className="lib-empty">
                <i className="fa-solid fa-magnifying-glass" />
                <h3>No scenarios found</h3>
                <p>Try a different search term or select a different category.</p>
              </div>
            ) : (
              scenarios.map((s) => (
                <article className="scenario-card" key={s.id}>
                  <div className="sc-img-box">
                    {s.image ? (
                      <img src={s.image} alt={s.title} />
                    ) : (
                      <i className="fa-solid fa-vr-cardboard" />
                    )}
                  </div>
                  <div className="sc-header">
                    {/* Show the scenario's own category name instead of the tag field */}
                    <span className="sc-tag">{getCategoryLabel(s.category)}</span>
                    {s.badge && <span className="sc-badge">{s.badge}</span>}
                  </div>
                  <div className="sc-body">
                    <div className="sc-title">{s.title}</div>
                    <p className="sc-desc">{s.description}</p>
                  </div>
                  <div className="sc-footer">
                    <Link href={`/simulation-library/${s.slug || s.id}`} className="btn btn-blue">
                      View Scenario
                    </Link>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {!loading && totalPages > 1 && (
          <nav className="lib-pagination" aria-label="Simulation library pagination">

            {/* Previous page */}
            {currentPage > 1 ? (
              <Link
                href={getPageHref(currentPage - 1)}
                className="lib-page-btn lib-page-arrow"
                onClick={() => changePage(currentPage - 1)}
                aria-label={`Previous page ${currentPage - 1}`}
              >
                <i className="fa-solid fa-chevron-left" />
              </Link>
            ) : (
              <Link
                href={getPageHref(1)}
                className="lib-page-btn lib-page-arrow"
                aria-label="Previous page"
              >
                <i className="fa-solid fa-chevron-left" />
              </Link>
            )}

            {/* Page numbers */}
            {getPageNumbers().map((page, index) =>
              typeof page === 'string' ? (
                <span className="lib-page-ellipsis" key={`${page}-${index}`}>
                  …
                </span>
              ) : (
                <Link
                  key={page}
                  href={getPageHref(page)}
                  className={`lib-page-btn${currentPage === page ? ' active' : ''}`}
                  onClick={() => changePage(page)}
                  aria-current={currentPage === page ? 'page' : undefined}
                >
                  {page}
                </Link>
              )
            )}

            {/* Next page */}
            {currentPage < totalPages ? (
              <Link
                href={getPageHref(currentPage + 1)}
                className="lib-page-btn lib-page-arrow"
                onClick={() => changePage(currentPage + 1)}
                aria-label="Next page"
              >
                <i className="fa-solid fa-chevron-right" />
              </Link>
            ) : (
              <span className="lib-page-btn lib-page-arrow" aria-disabled="true">
                <i className="fa-solid fa-chevron-right" />
              </span>
            )}
          </nav>
        )}
      </main>
    </div>
  );
}
