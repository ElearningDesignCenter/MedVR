'use client';
// components/blog/BlogSidebar.jsx

export default function BlogSidebar({ categories, total }) {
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

  return (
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
            <button className="bsb-cat-btn bsb-cat-btn--active" id="cat-all"
              onClick={(e) => {
                document.querySelectorAll('.bsb-cat-btn').forEach(b => b.classList.remove('bsb-cat-btn--active'));
                e.currentTarget.classList.add('bsb-cat-btn--active');
                handleCategory('');
              }}>
              <span>All Articles</span>
              <span className="bsb-cat-count">{total}</span>
            </button>
          </li>
          {categories.map((cat) => (
            <li key={cat.value}>
              <button className="bsb-cat-btn"
                onClick={(e) => {
                  document.querySelectorAll('.bsb-cat-btn').forEach(b => b.classList.remove('bsb-cat-btn--active'));
                  e.currentTarget.classList.add('bsb-cat-btn--active');
                  handleCategory(cat.value);
                }}>
                <span>{cat.label}</span>
                <span className="bsb-cat-count">{cat.count}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}