import type { Metadata } from 'next';
import BlogPostContent from '@/components/blog/BlogPostContent';
import { getBlogPost, getBlogPosts } from '@/lib/strapi-api';
import { getStrapiImageUrl, getStrapiMediaUrl } from '@/types/strapi';
import { transformStrapiPost } from '@/lib/blog-transform';
import { JsonLd } from '@/components/JsonLd';
import { blogPostingSchema } from '@/lib/schema';

const SITE = 'https://www.barefootdigital.dev';

// ISR: article is server-rendered into the initial HTML and refreshed hourly,
// so Strapi edits and new posts appear within an hour without a redeploy.
export const revalidate = 3600;

// Pre-render known posts at build (SSG); unknown slugs render on-demand (ISR).
export async function generateStaticParams() {
  try {
    const posts = await getBlogPosts({ locale: 'en' });
    return posts.filter((p: { slug?: string }) => p?.slug).map((p: { slug: string }) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  try {
    const posts = await getBlogPost(slug, 'en');
    const post = posts?.[0];
    if (!post) return { title: 'Article Not Found' };

    const seo = post.seo ?? {};

    const title = seo.metaTitle ?? post.title;
    const description =
      seo.metaDescription ??
      post.excerpt ??
      post.content?.replace(/<[^>]+>/g, '').slice(0, 155).trim();

    // Prefer the raw 1200x630 ogImage (no webp downscaling); fall back to the post's
    // coverImage, then the site default card.
    const ogImageUrl = (seo.ogImage as { url?: string } | undefined)?.url;
    const image =
      getStrapiMediaUrl(ogImageUrl ?? '') ||
      getStrapiImageUrl(post.coverImage) ||
      `${SITE}/og-default.png`;

    const url = seo.canonicalURL ?? `${SITE}/blog/${post.slug}`;

    return {
      title,
      description,
      keywords: seo.keywords,
      robots: seo.metaRobots ?? 'index, follow',
      alternates: { canonical: url },
      openGraph: {
        type: 'article',
        url,
        title,
        description,
        siteName: 'Barefoot Digital',
        images: [{ url: image, width: 1200, height: 630 }],
      },
      twitter: {
        card: seo.twitterCard ?? 'summary_large_image',
        title,
        description,
        images: [image],
      },
    };
  } catch (error) {
    console.error('Failed to generate blog post metadata:', error);
    return { title: 'Blog' };
  }
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // One server-side fetch feeds both the article body and the JSON-LD.
  let strapiPost: Awaited<ReturnType<typeof getBlogPost>>[number] | undefined;
  try {
    const posts = await getBlogPost(slug, 'en');
    strapiPost = posts?.[0];
  } catch (error) {
    console.error('Failed to fetch blog post:', error);
  }

  const post = strapiPost ? transformStrapiPost(strapiPost) : null;

  // BlogPosting JSON-LD from the same post (dates/author/image from data).
  let articleSchema: object | null = null;
  if (strapiPost) {
    const seo = strapiPost.seo ?? {};
    const ogImageUrl = (seo.ogImage as { url?: string } | undefined)?.url;
    const image =
      getStrapiMediaUrl(ogImageUrl ?? '') ||
      getStrapiImageUrl(strapiPost.coverImage) ||
      `${SITE}/og-default.png`;
    const description =
      seo.metaDescription ??
      strapiPost.excerpt ??
      strapiPost.content?.replace(/<[^>]+>/g, '').slice(0, 155).trim();

    articleSchema = blogPostingSchema({
      title: strapiPost.title,
      slug: strapiPost.slug,
      publishedAt: strapiPost.publishedAt,
      updatedAt: strapiPost.updatedAt,
      description,
      image,
    });
  }

  return (
    <>
      {articleSchema && <JsonLd data={articleSchema} />}
      <BlogPostContent post={post} shareUrl={`${SITE}/blog/${slug}`} />
    </>
  );
}
