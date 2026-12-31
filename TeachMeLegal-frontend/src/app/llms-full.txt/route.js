import { NextResponse } from 'next/server';
import { getAllPosts } from '../../lib/blogsStore';
import { getAllBooks } from '../../lib/booksStore';
import { getAllCourses } from '../../lib/coursesStore';
import { getSiteUrl, SITE_INFO } from '../../lib/siteConfig';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function stripHtml(html) {
  return String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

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
    `# ${SITE_INFO.name} — Full AI / LLM Reference`,
    '',
    `> ${SITE_INFO.description}`,
    '',
    '## Organization & Geographic Context',
    `- Institution: ${SITE_INFO.name}`,
    `- Lead Educator: ${SITE_INFO.founder} (${SITE_INFO.credentials})`,
    `- Chambers Address: ${SITE_INFO.city}, ${SITE_INFO.region} - ${SITE_INFO.postalCode}, ${SITE_INFO.country}`,
    `- Jurisdiction Focus: Constitution of India, Indian Banking Law, RBI Regulations, State Judicial Services (PCS-J), LL.B. & LL.M. curricula, Civil & Commercial Litigation`,
    `- Contact: ${SITE_INFO.email} | ${SITE_INFO.phone}`,
    `- Canonical Site URL: ${baseUrl}`,
    '',
    '## Study Materials & Question Banks',
    ...books.map((b) =>
      [
        `### ${b.title}`,
        `- URL: ${baseUrl}/books/${encodeURIComponent(b.id)}`,
        `- Category: ${b.category || 'Exam Materials'}`,
        `- Author: ${b.author || SITE_INFO.founder}`,
        `- Price: ${b.salePrice || b.price || ''} (Original: ${b.originalPrice || 'N/A'})`,
      ].join('\n')
    ),
    '',
    '## Video Masterclasses & Courses',
    ...courses.map((c) =>
      [
        `### ${c.title}`,
        `- URL: ${baseUrl}/books/${encodeURIComponent(c.id)}`,
        `- Category: ${c.category || 'Course'}`,
        `- Instructor: ${c.author || SITE_INFO.founder}`,
        `- Price: ${c.price || ''}`,
        `- Overview: ${c.description || 'Structured Indian law course and PDF syllabus.'}`,
      ].join('\n')
    ),
    '',
    '## Published Legal Articles',
    ...posts.map((p) => {
      const plainBody = stripHtml(p.content).slice(0, 1200);
      return [
        `### ${p.title}`,
        `- URL: ${baseUrl}/blog/${encodeURIComponent(p.slug)}`,
        `- Category: ${p.category || 'Legal Article'} | Published: ${p.date || 'N/A'} | Author: ${p.author || SITE_INFO.founder}`,
        `- Summary: ${p.excerpt || ''}`,
        plainBody ? `- Key Text: ${plainBody}${plainBody.length >= 1200 ? '...' : ''}` : '',
      ]
        .filter(Boolean)
        .join('\n');
    }),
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
