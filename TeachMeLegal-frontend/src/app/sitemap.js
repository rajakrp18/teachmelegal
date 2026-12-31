import { getAllPosts } from '../lib/blogsStore';
import { getAllBooks } from '../lib/booksStore';
import { getAllCourses } from '../lib/coursesStore';
import { getSiteUrl } from '../lib/siteConfig';

export const dynamic = 'force-dynamic';

export default async function sitemap() {
  const baseUrl = getSiteUrl();
  const now = new Date();

  const staticRoutes = [
    { path: '/', changeFrequency: 'weekly', priority: 1.0 },
    { path: '/courses', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/books', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/blog', changeFrequency: 'daily', priority: 0.9 },
    { path: '/about', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/contact', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/privacy', changeFrequency: 'yearly', priority: 0.4 },
    { path: '/refund', changeFrequency: 'yearly', priority: 0.4 },
    { path: '/llms.txt', changeFrequency: 'weekly', priority: 0.5 },
    { path: '/llms-full.txt', changeFrequency: 'weekly', priority: 0.5 },
  ].map((entry) => ({
    url: `${baseUrl}${entry.path}`,
    lastModified: now,
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  }));

  const [allBooks, allCourses, allPosts] = await Promise.all([
    getAllBooks(),
    getAllCourses(),
    getAllPosts(false),
  ]);

  const seenCatalogIds = new Set();
  const catalogEntries = [...allBooks, ...allCourses]
    .filter((item) => item && item.active !== false && item.id && !seenCatalogIds.has(item.id))
    .map((item) => {
      seenCatalogIds.add(item.id);
      return {
        url: `${baseUrl}/books/${encodeURIComponent(item.id)}`,
        lastModified: item.updatedAt ? new Date(item.updatedAt) : now,
        changeFrequency: 'weekly',
        priority: 0.8,
      };
    });

  const blogEntries = allPosts
    .filter((post) => post?.slug)
    .map((post) => ({
      url: `${baseUrl}/blog/${encodeURIComponent(post.slug)}`,
      lastModified: post.updatedAt ? new Date(post.updatedAt) : now,
      changeFrequency: 'weekly',
      priority: 0.85,
    }));

  return [...staticRoutes, ...catalogEntries, ...blogEntries];
}
