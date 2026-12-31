import { loadJsonArray, saveJsonArray } from './persistentJson';
import { getSupabaseAdmin, hasSupabaseServerConfig, unwrapSupabaseResult } from './supabaseServer';

const INITIAL_REVIEWS = [
  {
    id: 'rev-1',
    bookId: 'book-1',
    userName: 'Aarav Patel',
    rating: 5,
    comment: 'This PMLA guide really helped me clear my concepts. Highly recommended for Judiciary & Bank PO law exams.',
    createdAt: '2026-09-18T10:00:00.000Z'
  },
  {
    id: 'rev-2',
    bookId: 'book-1',
    userName: 'Neha Sharma',
    rating: 5,
    comment: 'Crisp statutory tables and case citations. Saved days of revision time.',
    createdAt: '2026-09-21T14:30:00.000Z'
  }
];

const STORE_KEY = '__reviewsStore';
const FILENAME = 'reviews.json';

function initReviewsStore() {
  return loadJsonArray(STORE_KEY, FILENAME, INITIAL_REVIEWS);
}

function mapReviewRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    bookId: row.book_id,
    userName: row.user_name,
    rating: Number(row.rating ?? 5),
    comment: row.comment,
    createdAt: row.created_at,
  };
}

export async function getReviewsByBookId(bookId) {
  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase
      .from('book_reviews')
      .select('*')
      .eq('book_id', bookId)
      .order('created_at', { ascending: false });
    return (unwrapSupabaseResult(res, 'getReviewsByBookId') || []).map(mapReviewRow);
  }

  const all = initReviewsStore();
  return all
    .filter(r => r.bookId === bookId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function addBookReview(bookId, { userName, rating, comment }) {
  const review = {
    id: `rev-${Date.now()}`,
    bookId,
    userName: (userName || '').trim() || 'Law Scholar',
    rating: Math.min(5, Math.max(1, Number(rating) || 5)),
    comment: (comment || '').trim(),
    createdAt: new Date().toISOString()
  };

  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase
      .from('book_reviews')
      .insert({
        id: review.id,
        book_id: review.bookId,
        user_name: review.userName,
        rating: review.rating,
        comment: review.comment,
        created_at: review.createdAt,
      })
      .select()
      .single();
    return mapReviewRow(unwrapSupabaseResult(res, 'addBookReview'));
  }

  const all = initReviewsStore();
  all.unshift(review);
  saveJsonArray(STORE_KEY, FILENAME, all);
  return review;
}
