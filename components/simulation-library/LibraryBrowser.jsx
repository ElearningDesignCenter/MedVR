'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { categories, categoryToneMap } from '@/data/simulation-library';

const ITEMS_PER_PAGE = 9;

export default function LibraryBrowser({ categoriesWithCounts, total: initialTotal }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [scenarios, setScenarios] = useState([]);
  const [total, setTotal] = useState(initialTotal || 0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Use real counts if passed, otherwise fall back to static
  const sidebarCategories = categoriesWithCounts || categories;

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

  useEffect(() => { fetchScenarios(); }, [fetchScenarios]);
  useEffect(() => { setCurrentPage(1); }, [activeCategory, difficulty, search]);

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
              <button
                key={cat.id}
                className={`lib-cat-btn${activeCategory === cat.id ? ' active' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
                aria-pressed={activeCategory === cat.id}
              >
                <span className="lib-cat-icon" style={{ background: tone.bg, color: tone.color }}>
                  <i className={`fa-solid ${cat.icon}`} />
                </span>
                <span>{cat.label}</span>
                <span className="lib-cat-count">{cat.count}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* ── MAIN ── */}
      <main className="lib-main">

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
                    <span className="sc-tag">{s.tag}</span>
                    {s.badge && <span className="sc-badge">{s.badge}</span>}
                  </div>
                  <div className="sc-body">
                    <div className="sc-title">{s.title}</div>
                    {/* {s.ageGroup && (
                      <div className="sc-patient">
                        <i className="fa-solid fa-user" style={{ marginRight: 5, fontSize: 13 }} />
                        {s.ageGroup}
                      </div>
                    )} */}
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
            <button className="lib-page-btn lib-page-arrow" onClick={() => changePage(currentPage - 1)} disabled={currentPage === 1}>
              <i className="fa-solid fa-chevron-left" />
            </button>
            {getPageNumbers().map((page) =>
              typeof page === 'string' ? (
                <span className="lib-page-ellipsis" key={page}>…</span>
              ) : (
                <button key={page} className={`lib-page-btn${currentPage === page ? ' active' : ''}`} onClick={() => changePage(page)}>
                  {page}
                </button>
              )
            )}
            <button className="lib-page-btn lib-page-arrow" onClick={() => changePage(currentPage + 1)} disabled={currentPage === totalPages}>
              <i className="fa-solid fa-chevron-right" />
            </button>
          </nav>
        )}

      </main>
    </div>
  );
}