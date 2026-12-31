import { NextResponse } from 'next/server';
import { getAllPosts } from '../../../lib/blogsStore';
import { getApprovedCommentCountMap } from '../../../lib/commentsStore';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const [posts, commentCounts] = await Promise.all([
      getAllPosts(false),
      getApprovedCommentCountMap(),
    ]);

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
