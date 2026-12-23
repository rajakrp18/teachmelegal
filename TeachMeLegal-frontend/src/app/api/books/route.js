import { NextResponse } from 'next/server';
import { getAllBooks } from '../../../lib/booksStore';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const books = getAllBooks().filter(b => b.active !== false);
    return NextResponse.json(
      { success: true, books },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        }
      }
    );
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
