import { BlogPost, BlogCategory } from '@/types/blog';
import { getStrapiMediaUrl } from '@/types/strapi';

/**
 * Map a raw Strapi blog post into the BlogPost shape the UI renders.
 * Runs server-side so the article body is part of the initial HTML (the
 * transform previously lived inside the client components). Deterministic —
 * the id falls back to the slug (never Math.random) to avoid hydration drift.
 */
export function transformStrapiPost(post: any): BlogPost {
  const authorData = post?.author;
  const categoryData = post?.category;
  const coverImageData = post?.coverImage;

  const coverUrl = coverImageData?.url || coverImageData?.data?.attributes?.url || null;
  const avatarUrl = authorData?.avatar?.url || authorData?.avatar?.data?.attributes?.url || null;

  return {
    id: post.id?.toString() || post.documentId || post.slug,
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    content: post.content,
    coverImage: getStrapiMediaUrl(coverUrl),
    author: {
      name: authorData?.name || 'Henry Barefoot',
      avatar: getStrapiMediaUrl(avatarUrl),
      bio: authorData?.bio,
    },
    tags: Array.isArray(post.tags) ? post.tags : [],
    category: categoryData?.name || 'Development',
    publishedAt: post.publishedAt,
    updatedAt: post.updatedAt,
    readingTime: post.readingTime || 5,
    sourceWikiPage: post.sourceWikiPage,
    codeSnippets: post.codeSnippets || [],
    businessContext: post.businessContext,
    industry: post.industry,
  };
}

export function transformStrapiCategory(cat: any): BlogCategory {
  return {
    name: cat?.name || 'Uncategorized',
    slug: cat?.slug || 'uncategorized',
    description: cat?.description || '',
    count: cat?.blog_posts?.length || 0,
  };
}
