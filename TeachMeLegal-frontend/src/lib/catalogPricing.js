import { getAllCourses } from './coursesStore';
import { getAllBooks } from './booksStore';
import { parseNumericPrice } from './catalogMerge';

const ELIGIBLE_NOTE_CATEGORIES = new Set([
  'exam material',
  'exam materials',
  'question bank',
  'revision chart',
  'subject wise notes',
  'subject notes',
]);

/**
 * Resolve authoritative item details and calculate subtotal + bundle discount
 * strictly from server-side catalog stores (`courses.json` + `books.json`).
 */
export async function calculateServerOrderQuote(requestedItems = []) {
  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    return { valid: false, error: 'Cart is empty.' };
  }

  const catalogById = new Map();
  const catalogByTitle = new Map();

  const [allCourses, allBooks] = await Promise.all([getAllCourses(), getAllBooks()]);

  for (const c of allCourses) {
    if (!c || c.active === false) continue;
    const norm = {
      id: c.id,
      title: c.title,
      category: c.category || 'Course',
      image: c.image || '',
      driveUrl: c.driveUrl || '',
      pdfUrl: c.pdfUrl || c.driveUrl || '/books/sample.pdf',
      unitPrice: parseNumericPrice(c.price, c.numericPrice),
    };
    if (norm.id) catalogById.set(String(norm.id), norm);
    if (norm.title) catalogByTitle.set(norm.title.toLowerCase().trim(), norm);
  }

  for (const b of allBooks) {
    if (!b || b.active === false) continue;
    const norm = {
      id: b.id,
      title: b.title,
      category: b.category || 'Study Material',
      image: b.image || '',
      driveUrl: b.driveUrl || '',
      pdfUrl: b.pdfUrl || b.driveUrl || '/books/sample.pdf',
      unitPrice: parseNumericPrice(b.salePrice || b.originalPrice, b.numericPrice),
    };
    if (norm.id && !catalogById.has(String(norm.id))) catalogById.set(String(norm.id), norm);
    if (norm.title && !catalogByTitle.has(norm.title.toLowerCase().trim())) {
      catalogByTitle.set(norm.title.toLowerCase().trim(), norm);
    }
  }

  const enrichedItems = [];
  let rawSubtotal = 0;
  let notesCount = 0;

  for (const raw of requestedItems) {
    const reqId = String(raw?.id || raw?._id || '').trim();
    const reqTitle = String(raw?.title || '').trim().toLowerCase();
    const match = (reqId && catalogById.get(reqId)) || (reqTitle && catalogByTitle.get(reqTitle));

    if (!match) {
      return {
        valid: false,
        error: `Catalog item "${raw?.title || reqId || 'unknown'}" is no longer available.`,
      };
    }

    const qty = Math.max(1, Math.min(20, Math.floor(Number(raw?.quantity) || 1)));
    rawSubtotal += match.unitPrice * qty;

    if (ELIGIBLE_NOTE_CATEGORIES.has(String(match.category || '').toLowerCase().trim())) {
      notesCount += qty;
    }

    enrichedItems.push({
      id: match.id,
      title: match.title,
      category: match.category,
      image: match.image,
      driveUrl: match.driveUrl,
      pdfUrl: match.pdfUrl,
      unitPrice: match.unitPrice,
      quantity: qty,
    });
  }

  const hasDiscount = notesCount >= 3;
  const discountAmount = hasDiscount ? rawSubtotal * 0.1 : 0;
  const finalTotal = Math.max(0, rawSubtotal - discountAmount);
  const amountPaise = Math.round(finalTotal * 100);

  return {
    valid: true,
    enrichedItems,
    rawSubtotal,
    hasDiscount,
    discountAmount,
    finalTotal,
    amountPaise,
  };
}
