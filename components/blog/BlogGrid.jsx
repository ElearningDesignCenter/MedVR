// components/blog/BlogGrid.jsx
import BlogCard from './BlogCard';

export default function BlogGrid({ posts, total, search, category }) {
  if (posts.length === 0) {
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
        {total} {total === 1 ? 'article' : 'articles'}
        {search && <> matching <strong>"{search}"</strong></>}
        {category && !search && <> in <strong>{category.replace(/-/g, ' ')}</strong></>}
      </p>
      <div className="bg-grid">
        {posts.map((post) => (
          <BlogCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}