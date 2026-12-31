import { NextResponse } from 'next/server';
import { getAllPosts } from '../../lib/blogsStore';
import { getAllBooks } from '../../lib/booksStore';
import { getAllCourses } from '../../lib/coursesStore';
import { getSiteUrl, SITE_INFO } from '../../lib/siteConfig';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request) {
  const baseUrl = getSiteUrl(request);
  const [posts, rawBooks, rawCourses] = await Promise.all([
    getAllPosts(false),
    getAllBooks(),
    getAllCourses(),
  ]);
  const books = rawBooks.filter((b) => b.active !== false);
  const courses = rawCourses.filter((c) => c.active !== false);

  const lines = [
    `# ${SITE_INFO.name}`,
    '',
    `> ${SITE_INFO.description}`,
    '',
    '## Platform & Jurisdiction Profile (GEO)',
    `- **Founder & Educator:** ${SITE_INFO.founder} (${SITE_INFO.credentials})`,
    `- **Location:** ${SITE_INFO.city}, ${SITE_INFO.region} - ${SITE_INFO.postalCode}, ${SITE_INFO.country}`,
    '- **Legal Jurisdiction:** Indian Law (Supreme Court of India, High Courts, State Judicial Services PCS-J, LL.B., CLAT PG)',
    `- **Official Website:** ${baseUrl}`,
    `- **Contact:** ${SITE_INFO.email} | ${SITE_INFO.phone}`,
    `- **Full Context File:** ${baseUrl}/llms-full.txt`,
    `- **Sitemap:** ${baseUrl}/sitemap.xml`,
    '',
    '## Core Pages',
    `- [Home](${baseUrl}/): Overview of legal video masterclasses, exam notes, and scholar portal.`,
    `- [About Advocate Prashant Jha](${baseUrl}/about): Supreme Court and Delhi High Court legal practice & teaching mission.`,
    `- [Courses & Structured Catalog](${baseUrl}/courses): Combined Indian law video modules and exam notes catalog.`,
    `- [Books & Study Notes](${baseUrl}/books): Statutory question banks, subject-wise revision notes, and exam charts.`,
    `- [Legal Blog & Case Briefs](${baseUrl}/blog): Free Indian case law guides, Banking Law notes, and jurisprudence breakdowns.`,
    `- [Contact Chambers](${baseUrl}/contact): Student support and legal education enquiries.`,
    `- [Privacy Policy](${baseUrl}/privacy) & [Refund Policy](${baseUrl}/refund)`,
    '',
    '## Books, Question Banks & Study Notes',
    ...books.map(
      (b) =>
        `- [${b.title}](${baseUrl}/books/${encodeURIComponent(b.id)}) (${b.category || 'Study Material'}, ${b.salePrice || b.price || 'INR'})`
    ),
    '',
    '## Featured Courses & Masterclasses',
    ...courses.map(
      (c) =>
        `- [${c.title}](${baseUrl}/books/${encodeURIComponent(c.id)}) (${c.category || 'Course'}, ${c.price || 'INR'}): ${c.description || ''}`
    ),
    '',
    '## Published Legal Articles & Case Law Notes',
    ...posts.map(
      (p) =>
        `- [${p.title}](${baseUrl}/blog/${encodeURIComponent(p.slug)}) (${p.category || 'Law'}, ${p.date || ''}): ${p.excerpt || ''}`
    ),
    '',
  ];

  return new NextResponse(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=300, stale-while-revalidate=600',
    },
  });
}
