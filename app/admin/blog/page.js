/**
 * app/admin/blog/page.js
 * Lists all blog posts from Sanity with links to edit in Studio.
 */

import Link from 'next/link';
import Image from 'next/image';
import { fetchSanity } from '@/lib/sanity/fetch';
import { urlFor } from '@/lib/sanity/image';

export const metadata = { title: 'Blog | MedVR Admin' };
export const dynamic = 'force-dynamic';

const ALL_POSTS_ADMIN_QUERY = `
  *[_type == "post"] | order(publishedAt desc) {
    _id,
    title,
    slug,
    publishedAt,
    excerpt,
    coverImage,
    "category": category->{ title },
    "author": author->{ name }
  }
`;

const ALL_CATEGORIES_QUERY = `
  *[_type == "category"] | order(title asc) { _id, title }
`;

function formatDate(date) {
  if (!date) return 'No date';
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

export default async function AdminBlogPage() {
  const [posts, categories] = await Promise.all([
    fetchSanity(ALL_POSTS_ADMIN_QUERY).catch(() => []),
    fetchSanity(ALL_CATEGORIES_QUERY).catch(() => []),
  ]);

  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const studioUrl = `/admin/studio`;

  return (
    <div className="admin-content">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Blog Posts</h1>
          <p className="admin-page-sub">{posts.length} posts · managed via Sanity Studio</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Link href="/admin/studio" className="admin-btn admin-btn--blue">
            <i className="fa-solid fa-paintbrush" /> Open Studio
          </Link>
          <a
            href={`${studioUrl}/intent/create/template=post/`}
            className="admin-btn admin-btn--primary"
            target="_blank" rel="noopener noreferrer"
          >
            <i className="fa-solid fa-plus" /> New Post
          </a>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <div className="admin-stat-card" style={{ flex: '1', minWidth: '140px' }}>
          <i className="fa-solid fa-pen-nib admin-stat-icon" style={{ color: '#10b981' }} />
          <div className="admin-stat-label">Total Posts</div>
          <div className="admin-stat-value">{posts.length}</div>
        </div>
        <div className="admin-stat-card" style={{ flex: '1', minWidth: '140px' }}>
          <i className="fa-solid fa-tag admin-stat-icon" style={{ color: '#1A6FA0' }} />
          <div className="admin-stat-label">Categories</div>
          <div className="admin-stat-value">{categories.length}</div>
        </div>
        <div className="admin-stat-card" style={{ flex: '1', minWidth: '140px' }}>
          <i className="fa-solid fa-calendar admin-stat-icon" style={{ color: '#f59e0b' }} />
          <div className="admin-stat-label">Latest Post</div>
          <div className="admin-stat-value" style={{ fontSize: '16px', marginTop: '4px' }}>
            {posts[0] ? formatDate(posts[0].publishedAt) : '-'}
          </div>
        </div>
      </div>

      {/* Posts table */}
      <div className="admin-card">
        <div className="admin-card-header">
          <span className="admin-card-title">All Posts</span>
          <Link href="/admin/studio" className="admin-btn admin-btn--outline admin-btn--sm">
            <i className="fa-solid fa-external-link" /> Manage in Studio
          </Link>
        </div>

        {posts.length === 0 ? (
          <div className="admin-empty">
            <i className="fa-solid fa-pen-nib" />
            <h3>No posts yet</h3>
            <p>Create your first blog post in Sanity Studio.</p>
            <Link href="/admin/studio" className="admin-btn admin-btn--blue" style={{ marginTop: '12px' }}>
              Open Studio
            </Link>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th style={{ width: '48px' }}></th>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Category</th>
                  <th>Published</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => {
                  const imageUrl = post.coverImage?.asset
                    ? urlFor(post.coverImage).width(80).height(60).fit('crop').url()
                    : null;
                  const slug = post.slug?.current ?? post.slug;

                  return (
                    <tr key={post._id}>
                      <td>
                        <div style={{ width: '48px', height: '36px', borderRadius: '6px', overflow: 'hidden', background: '#f3f4f6', flexShrink: 0 }}>
                          {imageUrl ? (
                            <img src={imageUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <i className="fa-solid fa-image" style={{ color: '#d1d5db', fontSize: '12px' }} />
                            </div>
                          )}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: '#111827', fontSize: '13.5px' }}>{post.title}</div>
                        {post.excerpt && (
                          <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px', maxWidth: '400px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {post.excerpt}
                          </div>
                        )}
                      </td>
                      <td style={{ fontSize: '13px', color: '#6b7280' }}>{post.author?.name ?? '-'}</td>
                      <td>
                        {post.category?.title ? (
                          <span className="admin-badge admin-badge--published">{post.category.title}</span>
                        ) : '-'}
                      </td>
                      <td style={{ fontSize: '12px', color: '#6b7280', whiteSpace: 'nowrap' }}>
                        {formatDate(post.publishedAt)}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <a
                            href={`/blog/${slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="admin-btn admin-btn--outline admin-btn--sm"
                            title="View live post"
                          >
                            <i className="fa-solid fa-eye" />
                          </a>
                          <a
                            href={`/admin/studio/intent/edit/id=${post._id}/`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="admin-btn admin-btn--blue admin-btn--sm"
                            title="Edit in Studio"
                          >
                            <i className="fa-solid fa-pen" /> Edit
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}