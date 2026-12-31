import { NextResponse } from 'next/server';
import { getAllPosts, createPost } from '../../../../lib/blogsStore';
import { getApprovedCommentCountMap, getAllCommentsAdmin } from '../../../../lib/commentsStore';
import { requireAdminSession, unauthorizedAdminResponse } from '../../../../lib/adminRouteGuard';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) return unauthorizedAdminResponse();

  try {
    const [commentCounts, allComments, rawPosts] = await Promise.all([
      getApprovedCommentCountMap(),
      getAllCommentsAdmin(),
      getAllPosts(true),
    ]);
    const totalComments = allComments.length;
    const posts = rawPosts.map((p) => {
      const slugKey = String(p.slug || '').trim().toLowerCase();
      return {
        ...p,
        views: Number(p.views) || 0,
        comments: commentCounts[slugKey] ?? (Number(p.comments) || 0),
      };
    });
    return NextResponse.json(
      { success: true, posts, totalComments },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate'
        }
      }
    );
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  const admin = await requireAdminSession();
  if (!admin) return unauthorizedAdminResponse();

  try {
    const body = await request.json();
    if (!body.title || !body.content) {
      return NextResponse.json({ success: false, error: 'Title and content are required.' }, { status: 400 });
    }
    const newPost = await createPost(body);
    return NextResponse.json(
      { success: true, post: newPost },
      {
        status: 201,
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate'
        }
      }
    );
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
