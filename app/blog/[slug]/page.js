// app/blog/[slug]/page.js
import { notFound } from 'next/navigation';
import { fetchSanity } from '@/lib/sanity/fetch';
import { POST_BY_SLUG_QUERY, ALL_POST_SLUGS_QUERY, ALL_POSTS_QUERY } from '@/lib/sanity/queries';
import BlogPostHero from '@/components/blog/BlogPostHero';
import BlogPostBody from '@/components/blog/BlogPostBody';
import BlogPostSidebar from '@/components/blog/BlogPostSidebar';
import '@/styles/pages/blog.css';

export const revalidate = 60;

// Pre-build all post pages at build time
export async function generateStaticParams() {
  const slugs = await fetchSanity(ALL_POST_SLUGS_QUERY);
  return slugs.map((s) => ({ slug: s.slug }));
}

// Generate <head> metadata per post
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await fetchSanity(POST_BY_SLUG_QUERY, { slug });
  if (!post) return {};

  return {
    title: post.seo?.metaTitle || `${post.title} | MedVR Education`,
    description: post.seo?.metaDescription || post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      publishedTime: post.publishedAt,
    },
  };
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;

  // Fetch the current post and all posts (for related) in parallel
  const [post, allPosts] = await Promise.all([
    fetchSanity(POST_BY_SLUG_QUERY, { slug }),
    fetchSanity(ALL_POSTS_QUERY),
  ]);

  if (!post) notFound();

  // Related posts - same category, exclude current
  const related = allPosts
    .filter(
      (p) =>
        p.category?.slug?.current === post.category?.slug?.current &&
        p.slug?.current !== slug
    )
    .slice(0, 3);

  return (
    <>
      <BlogPostHero post={post} />
      <section className="bp-section">
        <div className="bp-inner">
          <BlogPostBody body={post.body} />
          <BlogPostSidebar related={related} />
        </div>
      </section>
    </>
  );
}
