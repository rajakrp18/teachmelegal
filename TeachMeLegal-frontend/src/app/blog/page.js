import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import BlogList from '../../components/BlogList';
import { getAllPosts } from '../../lib/blogsStore';
import { getApprovedCommentCountMap } from '../../lib/commentsStore';
import './blog.css';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata = {
  title: 'Legal Blog & Articles | Teach Me Legal',
  description: 'Read legal insights, landmark case analyses, and statutory guides by Advocate Prashant Jha.',
};

export default async function BlogPage() {
  let posts = getAllPosts(false);
  const commentCounts = getApprovedCommentCountMap();

  const adminUrl = process.env.ADMIN_BACKEND_URL;
  if (adminUrl && !adminUrl.includes('localhost')) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3000);
      const res = await fetch(`${adminUrl}/api/blogs`, {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache' },
        signal: controller.signal
      });
      clearTimeout(timeout);
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.posts) && data.posts.length > 0) {
          const idMap = new Map();
          posts.forEach(p => idMap.set(p.id || p.slug, p));
          data.posts.forEach(p => idMap.set(p.id || p.slug, p));
          posts = Array.from(idMap.values());
        }
      }
    } catch (e) {}
  }

  posts = posts.map((p) => {
    const slugKey = String(p.slug || '').trim().toLowerCase();
    return {
      ...p,
      views: Number(p.views) || 0,
      comments: commentCounts[slugKey] ?? (Number(p.comments) || 0),
    };
  });

  return (
    <main className="blog-page-wrapper">
      <Navbar />
      <section className="blog-hero">
        <div className="container blog-hero-container">
          <span className="editorial-eyebrow centered">
            Courtroom Insights &amp; Jurisprudence
          </span>
          <h1 className="blog-hero-title">
            Legal <span className="gold-highlight">Articles &amp; Case Studies</span>
          </h1>
          <p className="blog-hero-subtitle">
            Statutory breakdowns, landmark Supreme Court judgment analyses, and practical exam notes written by Advocate Prashant Jha.
          </p>
        </div>
      </section>
      <BlogList initialPosts={posts} />
      <Footer />
    </main>
  );
}
