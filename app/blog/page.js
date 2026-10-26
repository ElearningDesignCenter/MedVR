// app/blog/page.js
import BlogHero from '@/components/blog/BlogHero';
import BlogSidebar from '@/components/blog/BlogSidebar';
import BlogListing from '@/components/blog/BlogListing';
import { fetchSanity } from '@/lib/sanity/fetch';
import { ALL_POSTS_QUERY, ALL_CATEGORIES_QUERY } from '@/lib/sanity/queries';
import '@/styles/pages/blog.css';

export const revalidate = 60; // ISR - revalidate every 60 seconds

export const metadata = {
  title: 'Blog | MedVR Education',
  description: 'Insights, research, and updates on XR in healthcare training.',
};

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
