import type { Metadata } from 'next';
import BlogPageContent from '@/components/blog/BlogPageContent';
import { getBlogPosts, getBlogCategories } from '@/lib/strapi-api';
import { transformStrapiPost, transformStrapiCategory } from '@/lib/blog-transform';
import { seoMeta } from '@/lib/page-metadata';

const BLOG_TITLE = 'Blog — AI Automation for Local Business | Barefoot Digital';
const BLOG_DESCRIPTION =
  'Field notes on AI automation and adoption for local service businesses and B2B teams — answering every lead and missed call, and running production-grade systems.';

export const metadata: Metadata = {
  title: { absolute: BLOG_TITLE },
  description: BLOG_DESCRIPTION,
  ...seoMeta({ path: '/blog', title: BLOG_TITLE, description: BLOG_DESCRIPTION }),
};

// ISR: the post list is server-rendered into the initial HTML and refreshed
// hourly, so new Strapi posts appear within an hour without a redeploy.
export const revalidate = 3600;

export default async function BlogPage() {
  // Fetch server-side so post titles/excerpts are in the initial HTML (was a
  // client-side fetch, which left the list empty for non-JS crawlers).
  let posts = [] as ReturnType<typeof transformStrapiPost>[];
  let categories = [] as ReturnType<typeof transformStrapiCategory>[];
  try {
    const [strapiPosts, strapiCategories] = await Promise.all([
      getBlogPosts({ locale: 'en' }),
      getBlogCategories(),
    ]);
    posts = strapiPosts.filter((p: { title?: string }) => p?.title).map(transformStrapiPost);
    categories = strapiCategories.filter((c: { name?: string }) => c?.name).map(transformStrapiCategory);
  } catch (error) {
    console.error('Failed to fetch blog listing:', error);
  }

  return <BlogPageContent posts={posts} categories={categories} />;
}
