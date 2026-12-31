import { NextResponse } from 'next/server';
import { deleteBlogComment, updateCommentStatus } from '../../../../../lib/commentsStore';
import { requireAdminSession, unauthorizedAdminResponse } from '../../../../../lib/adminRouteGuard';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function PUT(request, { params }) {
  const admin = await requireAdminSession();
  if (!admin) return unauthorizedAdminResponse();

  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const updated = await updateCommentStatus(id, body.status);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Comment not found.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, comment: updated });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const admin = await requireAdminSession();
  if (!admin) return unauthorizedAdminResponse();

  try {
    const { id } = await params;
    const removed = await deleteBlogComment(id);
    if (!removed) {
      return NextResponse.json({ success: false, error: 'Comment not found.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: 'Comment deleted.' });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
