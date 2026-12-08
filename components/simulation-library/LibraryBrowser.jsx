'use client';
/**
 * components/simulation-library/LibraryBrowser.jsx
 *
 * The URL is the single source of truth. The server page reads the filters from
 * the URL and passes the matching (cached) results in as props. This component
 * only changes the URL — it never fetches from the database itself.
 *
 *   - category / pagination: one navigation per click
 *   - search: one navigation 400 ms after the user stops typing
 *   - no link prefetching (each prefetch would be another server render)
 */

import { useRouter } from 'next/navigation';
import { useState, useEffect, useRef, useTransition, useCallback } from 'react';
import Link from 'next/link';
import { categories, categoryToneMap } from '@/data/simulation-library';

const ITEMS_PER_PAGE = 9;
const SEARCH_DEBOUNCE_MS = 400;

function buildHref({ category, difficulty, search, page }) {
  const params = new URLSearchParams();
  if (page > 1) params.set('page', String(page));
  if (category && category !== 'all') params.set('category', category);
  if (difficulty && difficulty !== 'all') params.set('difficulty', difficulty);
  if (search) params.set('search', search);
  const qs = params.toString();
  return qs ? `/simulation-library?${qs}` : '/simulation-library';
}

/** Let ctrl/cmd/shift/middle-click open a new tab as normal. */
const isPlainClick = (e) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

export default function LibraryBrowser({
  categoriesWithCounts,
  scenarios = [],
  total = 0,
  totalPages = 1,
  category = 'all',
  difficulty = 'all',
  search = '',
  page = 1,
  failed = false,
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const current = { category, difficulty, search, page };
  const sidebarCategories = categoriesWithCounts || categories;

  const navigate = useCallback((changes, { replace = false, scrollToResults = false } = {}) => {
    const href = buildHref({ ...current, ...changes });
    startTransition(() => {
      if (replace) router.replace(href, { scroll: false });
      else router.push(href, { scroll: false });
    });
    if (scrollToResults) {
      requestAnimationFrame(() => {
        document.querySelector('.lib-main')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, difficulty, search, page, router]);

  // ── Search: local input, debounced into the URL ──────────────────────
  const [searchInput, setSearchInput] = useState(search);
  const lastSentSearch = useRef(search);

  // URL changed from outside (back/forward, category link): sync the box,
  // but never overwrite what the user is still typing.
  useEffect(() => {
    if (search !== lastSentSearch.current) {
      lastSentSearch.current = search;
      setSearchInput(search);
    }
  }, [search]);

  useEffect(() => {
    const q = searchInput.trim();
    if (q === lastSentSearch.current) return;
    const t = setTimeout(() => {
      lastSentSearch.current = q;
      navigate({ search: q, page: 1 }, { replace: true });
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [searchInput, navigate]);

  // ── Helpers ──────────────────────────────────────────────────────────
  const getCategoryLabel = (categoryId) => {
    if (!categoryId) return '';
    const found = sidebarCategories.find((c) => c.id === categoryId);
    if (found) return found.label;
    return categoryId.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const goToPage = (p) => (e) => {
    if (!isPlainClick(e)) return;
    e.preventDefault();
    if (p < 1 || p > totalPages || p === page) return;
    navigate({ page: p }, { scrollToResults: true });
  };

  const selectCategory = (id) => (e) => {
    if (e && !isPlainClick(e)) return;
    e?.preventDefault();
    if (id === category) return;
    navigate({ category: id, page: 1 });
  };

  const getPageNumbers = () => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (page <= 4) return [1, 2, 3, 4, 5, 'ellipsis-right', totalPages];
    if (page >= totalPages - 3) return [1, 'ellipsis-left', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    return [1, 'ellipsis-left', page - 1, page, page + 1, 'ellipsis-right', totalPages];
  };

  const start = (page - 1) * ITEMS_PER_PAGE + 1;
  const end = Math.min(page * ITEMS_PER_PAGE, total);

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
                href={buildHref({ category: cat.id, page: 1 })}
                prefetch={false}
                className={`lib-cat-btn${category === cat.id ? ' active' : ''}`}
                onClick={selectCategory(cat.id)}
                aria-current={category === cat.id ? 'page' : undefined}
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
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search scenarios"
            />
          </div>
          <div className="lib-mobile-divider" />
          <div className="lib-mobile-select-wrap">
            <select
              className="lib-mobile-select"
              value={category}
              onChange={(e) => navigate({ category: e.target.value, page: 1 })}
              aria-label="Filter by category"
            >
              {sidebarCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label} ({cat.count ?? 0})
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
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search scenarios"
            />
          </div>
        </div>

        {failed ? (
          <div className="lib-error">
            <i className="fa-solid fa-circle-exclamation" />
            <p>Failed to load scenarios. Please try again.</p>
            <button className="btn btn-blue" onClick={() => startTransition(() => router.refresh())}>
              {isPending ? 'Retrying…' : 'Try Again'}
            </button>
          </div>
        ) : (
          <>
            <p className="lib-results-count">
              {isPending && <i className="fa-solid fa-spinner fa-spin" style={{ marginRight: '8px' }} />}
              Showing <strong>{total === 0 ? 0 : start}–{end}</strong> of <strong>{total}</strong> scenarios
              {category !== 'all' && (
                <> in <strong>{getCategoryLabel(category)}</strong></>
              )}
            </p>

            <div
              className="scenario-grid"
              aria-busy={isPending}
              style={{ opacity: isPending ? 0.55 : 1, transition: 'opacity 150ms ease' }}
            >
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
                        <img src={s.image} alt={s.title} loading="lazy" />
                      ) : (
                        <i className="fa-solid fa-vr-cardboard" />
                      )}
                    </div>
                    <div className="sc-header">
                      <span className="sc-tag">{getCategoryLabel(s.category)}</span>
                      {s.badge && <span className="sc-badge">{s.badge}</span>}
                    </div>
                    <div className="sc-body">
                      <div className="sc-title">{s.title}</div>
                      <p className="sc-desc">{s.description}</p>
                    </div>
                    <div className="sc-footer">
                      <Link href={`/simulation-library/${s.slug || s.id}`} prefetch={false} className="btn btn-blue">
                        View Scenario
                      </Link>
                    </div>
                  </article>
                ))
              )}
            </div>

            {totalPages > 1 && (
              <nav className="lib-pagination" aria-label="Simulation library pagination">
                {page > 1 ? (
                  <Link
                    href={buildHref({ ...current, page: page - 1 })}
                    prefetch={false}
                    className="lib-page-btn lib-page-arrow"
                    onClick={goToPage(page - 1)}
                    aria-label={`Previous page ${page - 1}`}
                  >
                    <i className="fa-solid fa-chevron-left" />
                  </Link>
                ) : (
                  <span className="lib-page-btn lib-page-arrow" aria-disabled="true">
                    <i className="fa-solid fa-chevron-left" />
                  </span>
                )}

                {getPageNumbers().map((p, index) =>
                  typeof p === 'string' ? (
                    <span className="lib-page-ellipsis" key={`${p}-${index}`}>…</span>
                  ) : (
                    <Link
                      key={p}
                      href={buildHref({ ...current, page: p })}
                      prefetch={false}
                      className={`lib-page-btn${page === p ? ' active' : ''}`}
                      onClick={goToPage(p)}
                      aria-current={page === p ? 'page' : undefined}
                    >
                      {p}
                    </Link>
                  ),
                )}

                {page < totalPages ? (
                  <Link
                    href={buildHref({ ...current, page: page + 1 })}
                    prefetch={false}
                    className="lib-page-btn lib-page-arrow"
                    onClick={goToPage(page + 1)}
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
          </>
        )}
      </main>
    </div>
  );
}
