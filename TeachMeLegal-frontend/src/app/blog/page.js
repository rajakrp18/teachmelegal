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
  const [commentCounts, rawPosts] = await Promise.all([
    getApprovedCommentCountMap(),
    getAllPosts(false),
  ]);
  const posts = rawPosts.map((p) => {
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
