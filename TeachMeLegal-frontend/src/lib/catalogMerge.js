/**
 * Shared client/server catalog normalizer merging admin courses and study books/notes
 * into a uniform product shape while preserving uploaded PDF URLs and Drive links.
 */

export function parseNumericPrice(rawPrice, fallbackNumeric) {
  if (typeof fallbackNumeric === 'number' && !Number.isNaN(fallbackNumeric)) {
    return fallbackNumeric;
  }
  const parsed = parseFloat(String(rawPrice || '0').replace(/[^0-9.]/g, ''));
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function normalizeCatalogItem(item = {}, sourceType = 'book') {
  const id = String(item.id || item._id || '');
  const displayPrice = item.salePrice || item.price || '₹0';
  const pdfLocation = String(item.driveUrl || item.pdfUrl || '').trim();

  return {
    ...item,
    id,
    title: item.title || 'Untitled Legal Material',
    category: item.category || (sourceType === 'course' ? 'Course' : 'Law Notes'),
    author: item.author || 'Adv. Prashant Jha',
    image: item.image || '/books/default.jpg',
    price: item.price || displayPrice,
    salePrice: displayPrice,
    originalPrice: item.originalPrice || '',
    numericPrice: parseNumericPrice(displayPrice, item.numericPrice),
    badge: item.badge || (sourceType === 'course' ? 'Course' : ''),
    badgeColor: item.badgeColor || '#cfa856',
    description: item.description || '',
    driveUrl: item.driveUrl || pdfLocation,
    pdfUrl: item.pdfUrl || pdfLocation,
    hasPdf: Boolean(pdfLocation),
    sourceType: item.sourceType || sourceType,
    active: item.active !== false,
  };
}

export function mergeCoursesAndBooks(courses = [], books = []) {
  const merged = [];
  const seenIds = new Set();

  const appendUnique = (items, sourceType) => {
    if (!Array.isArray(items)) return;
    for (const raw of items) {
      if (!raw || raw.active === false) continue;
      const item = normalizeCatalogItem(raw, sourceType);
      if (!item.id || seenIds.has(item.id)) continue;
      seenIds.add(item.id);
      merged.push(item);
    }
  };

  // List active courses first so newly uploaded courses appear prominently on /courses and homepage
  appendUnique(courses, 'course');
  appendUnique(books, 'book');

  return merged;
}

export function resolvePdfViewUrl(rawUrl) {
  const url = String(rawUrl || '').trim();
  if (!url || url === '/books/sample.pdf') return '';

  // Convert Google Drive file /view URLs into embeddable /preview URLs
  const driveFileMatch = url.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i);
  if (driveFileMatch?.[1]) {
    return `https://drive.google.com/file/d/${driveFileMatch[1]}/preview`;
  }

  return url;
}

/**
 * Strip raw private PDF/Drive links from unpaid public catalog responses
 * unless requester is an authenticated Admin or enrolled buyer of that item.
 */
export function sanitizePublicCatalogItems(
  items = [],
  sourceType = 'book',
  { isAdmin = false, enrolledCourses = [] } = {}
) {
  const enrolledIds = new Set(
    (enrolledCourses || []).map((c) => String(c?.id || '')).filter(Boolean)
  );
  const enrolledTitles = new Set(
    (enrolledCourses || []).map((c) => String(c?.title || '').toLowerCase().trim()).filter(Boolean)
  );

  return items
    .filter((item) => item && item.active !== false)
    .map((item) => {
      const normalized = normalizeCatalogItem(item, sourceType);
      const isFree = normalized.numericPrice <= 0;
      const isEnrolled =
        isAdmin ||
        isFree ||
        enrolledIds.has(normalized.id) ||
        enrolledTitles.has(normalized.title.toLowerCase().trim());

      return {
        ...normalized,
        isFree,
        isUnlocked: isEnrolled,
        driveUrl: isEnrolled ? normalized.driveUrl : '',
        pdfUrl: isEnrolled ? normalized.pdfUrl : '',
      };
    });
}
