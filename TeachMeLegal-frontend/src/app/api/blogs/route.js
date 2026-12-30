import { NextResponse } from 'next/server';
import { getAllPosts } from '../../../lib/blogsStore';
import { getApprovedCommentCountMap } from '../../../lib/commentsStore';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    let posts = getAllPosts(false);
    const commentCounts = getApprovedCommentCountMap();

    // Optional external admin sync only when explicitly configured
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
      } catch (err) {}
    }

    const enrichedPosts = posts.map((p) => {
      const slugKey = String(p.slug || '').trim().toLowerCase();
      return {
        ...p,
        views: Number(p.views) || 0,
        comments: commentCounts[slugKey] ?? (Number(p.comments) || 0),
      };
    });

    return NextResponse.json(
      { success: true, posts: enrichedPosts },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        }
      }
    );
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
