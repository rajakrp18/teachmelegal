import { loadJsonArray, saveJsonArray } from './persistentJson';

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

export function getReviewsByBookId(bookId) {
  const all = initReviewsStore();
  return all
    .filter(r => r.bookId === bookId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function addBookReview(bookId, { userName, rating, comment }) {
  const all = initReviewsStore();
  const review = {
    id: `rev-${Date.now()}`,
    bookId,
    userName: (userName || '').trim() || 'Law Scholar',
    rating: Math.min(5, Math.max(1, Number(rating) || 5)),
    comment: (comment || '').trim(),
    createdAt: new Date().toISOString()
  };
  all.unshift(review);
  saveJsonArray(STORE_KEY, FILENAME, all);
  return review;
}
