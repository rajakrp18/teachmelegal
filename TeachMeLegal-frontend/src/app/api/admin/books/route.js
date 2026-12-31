import { NextResponse } from 'next/server';
import { getAllBooks, createBook } from '../../../../lib/booksStore';
import { requireAdminSession, unauthorizedAdminResponse } from '../../../../lib/adminRouteGuard';

export const dynamic = 'force-dynamic';

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) return unauthorizedAdminResponse();

  try {
    const books = await getAllBooks();
    return NextResponse.json({ success: true, books });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  const admin = await requireAdminSession();
  if (!admin) return unauthorizedAdminResponse();

  try {
    const body = await request.json();
    if (!body.title) {
      return NextResponse.json({ success: false, error: 'Book title is required.' }, { status: 400 });
    }
    const newBook = await createBook(body);
    return NextResponse.json({ success: true, book: newBook }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
