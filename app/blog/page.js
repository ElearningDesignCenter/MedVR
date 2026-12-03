// app/blog/page.js
import BlogHero from '@/components/blog/BlogHero';
import BlogSidebar from '@/components/blog/BlogSidebar';
import BlogListing from '@/components/blog/BlogListing';
import { fetchSanity } from '@/lib/sanity/fetch';
import { ALL_POSTS_QUERY, ALL_CATEGORIES_QUERY } from '@/lib/sanity/queries';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';
import '@/styles/pages/blog.css';

export const revalidate = 60; // ISR - revalidate every 60 seconds

export const metadata = pageMetadata({
  title: 'Blog',
  description: 'Insights, research, and updates on XR in healthcare training.',
  path: '/blog',
  image: '/blog-hero-bg.jpg',
});

export default async function BlogPage() {
  // Fetch posts and categories in parallel from Sanity
  const [posts, categories] = await Promise.all([
    fetchSanity(ALL_POSTS_QUERY),
    fetchSanity(ALL_CATEGORIES_QUERY),
  ]);

  // Add post count per category for the sidebar
  const categoryCounts = categories.map((cat) => ({
    ...cat,
    value: cat.slug?.current ?? cat._id,
    label: cat.title,
    count: posts.filter((p) => p.category?.slug?.current === cat.slug?.current).length,
  }));

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Blog', path: '/blog' },
      ])} />
      <BlogHero />
      <section className="bl-section">
        <div className="bl-inner">
          <BlogSidebar
            categories={categoryCounts}
            total={posts.length}
          />
          <div className="bl-main">
            <BlogListing allPosts={posts} />
          </div>
        </div>
      </section>
    </>
  );
}
