import { loadJsonArray, saveJsonArray } from './persistentJson';
import { getSupabaseAdmin, hasSupabaseServerConfig, unwrapSupabaseResult } from './supabaseServer';

const INITIAL_BOOKS = [
  {
    id: "book-1",
    title: 'Prevention of Money Laundering Act, 2002',
    category: 'Exam Materials',
    originalPrice: '₹299.00',
    salePrice: '₹99.00',
    numericPrice: 99,
    badge: 'Sale!',
    image: '/books/money-laundering-act-2002.png',
    author: 'Adv. Prashant Jha',
    date: 'Nov 2026',
    active: true
  },
  {
    id: "book-2",
    title: 'Question Bank of Indian Legal and Constitutional History',
    category: 'Question Bank',
    originalPrice: '₹199.00',
    salePrice: '₹49.00',
    numericPrice: 49,
    badge: 'Sale!',
    image: '/books/question-bank-constitutional-history.png',
    author: 'Adv. Prashant Jha',
    date: 'Nov 2026',
    active: true
  },
  {
    id: "book-3",
    title: 'Question Bank of Environmental Law',
    category: 'Question Bank',
    originalPrice: '₹199.00',
    salePrice: '₹49.00',
    numericPrice: 49,
    badge: 'Sale!',
    image: '/books/question-bank-environmental-law.png',
    author: 'Adv. Prashant Jha',
    date: 'Oct 2026',
    active: true
  },
  {
    id: "book-4",
    title: 'Question Bank of Jurisprudence',
    category: 'Question Bank',
    originalPrice: '₹149.00',
    salePrice: '₹49.00',
    numericPrice: 49,
    badge: 'Sale!',
    image: '/books/question-bank-jurisprudence.png',
    author: 'Adv. Prashant Jha',
    date: 'Oct 2026',
    active: true
  },
  {
    id: "book-5",
    title: 'Revision Book of Jurisprudence',
    category: 'Revision Chart',
    originalPrice: '₹350.00',
    salePrice: '₹45.00',
    numericPrice: 45,
    badge: 'Sale!',
    image: '/books/revision-jurisprudence.jpeg',
    author: 'Adv. Prashant Jha',
    date: 'Oct 2026',
    active: true
  },
  {
    id: "book-6",
    title: 'Jurisprudence Notes',
    category: 'Subject wise Notes',
    originalPrice: '₹600.00',
    salePrice: '₹99.00',
    numericPrice: 99,
    badge: 'Sale!',
    image: '/books/jurisprudence-notes.jpg',
    author: 'Adv. Prashant Jha',
    date: 'Sep 2026',
    active: true
  },
  {
    id: "book-7",
    title: 'Banking Law Notes',
    category: 'Subject wise Notes',
    originalPrice: '₹299.00',
    salePrice: '₹99.00',
    numericPrice: 99,
    badge: 'Sale!',
    image: '/books/banking-law-notes.jpg',
    author: 'Adv. Prashant Jha',
    date: 'Sep 2026',
    active: true
  },
  {
    id: "book-8",
    title: 'Environmental Law in India',
    category: 'Exam Materials',
    originalPrice: '₹299.00',
    salePrice: '₹99.00',
    numericPrice: 99,
    badge: 'Sale!',
    image: '/books/environmental-law-in-india.png',
    author: 'Adv. Prashant Jha',
    date: 'Sep 2026',
    active: true
  },
  {
    id: "book-9",
    title: 'Revision Book of Environmental Law',
    category: 'Revision Chart',
    originalPrice: '₹249.00',
    salePrice: '₹49.00',
    numericPrice: 49,
    badge: 'Sale!',
    image: '/books/revision-environmental-law.jpeg',
    author: 'Adv. Prashant Jha',
    date: 'Aug 2026',
    active: true
  },
  {
    id: "book-10",
    title: 'Indian Legal & Constitutional History',
    category: 'Subject wise Notes',
    originalPrice: '₹399.00',
    salePrice: '₹99.00',
    numericPrice: 99,
    badge: 'Sale!',
    image: '/books/indian-legal-constitutional-history.png',
    author: 'Adv. Prashant Jha',
    date: 'Aug 2026',
    active: true
  }
];

const STORE_KEY = '__adminBooksStore';
const FILENAME = 'books.json';

function initBooksStore() {
  return loadJsonArray(STORE_KEY, FILENAME, INITIAL_BOOKS);
}

function saveBooksToDisk() {
  saveJsonArray(STORE_KEY, FILENAME, global[STORE_KEY] || []);
}

function mapBookRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    category: row.category || 'Exam Materials',
    originalPrice: row.original_price || '₹299.00',
    salePrice: row.sale_price || '₹99.00',
    numericPrice: Number(row.numeric_price ?? 99),
    badge: row.badge || 'Sale!',
    image: row.image || '',
    author: row.author || 'Adv. Prashant Jha',
    icon: row.icon || '📘',
    edition: row.edition || '',
    driveUrl: row.drive_url || '',
    pdfUrl: row.pdf_url || '',
    date: row.date || '',
    active: row.active !== false,
  };
}

export async function getAllBooks() {
  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase
      .from('books')
      .select('*')
      .order('created_at', { ascending: false })
      .order('sort_order', { ascending: true });
    return (unwrapSupabaseResult(res, 'getAllBooks') || []).map(mapBookRow);
  }
  return initBooksStore();
}

export async function getBookById(id) {
  if (!id) return null;
  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase.from('books').select('*').eq('id', id).maybeSingle();
    const row = unwrapSupabaseResult(res, 'getBookById');
    return mapBookRow(row);
  }
  return initBooksStore().find(b => b.id === id) || null;
}

export async function createBook(data) {
  const newBook = {
    id: `book-${Date.now()}`,
    title: data.title,
    category: data.category || 'Exam Materials',
    originalPrice: data.originalPrice ? (data.originalPrice.startsWith('₹') ? data.originalPrice : `₹${data.originalPrice}`) : '₹299.00',
    salePrice: data.salePrice ? (data.salePrice.startsWith('₹') ? data.salePrice : `₹${data.salePrice}`) : '₹99.00',
    numericPrice: parseFloat(data.numericPrice || data.salePrice?.replace(/[^0-9.]/g, '') || 99),
    badge: data.badge || 'Sale!',
    image: data.image || '/books/money-laundering-act-2002.png',
    author: data.author || 'Adv. Prashant Jha',
    icon: data.icon || '📘',
    edition: data.edition || '',
    driveUrl: data.driveUrl || '',
    pdfUrl: data.pdfUrl || '',
    date: data.date || new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    active: data.active !== false
  };

  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const nowIso = new Date().toISOString();
    const res = await supabase
      .from('books')
      .insert({
        id: newBook.id,
        title: newBook.title,
        category: newBook.category,
        original_price: newBook.originalPrice,
        sale_price: newBook.salePrice,
        numeric_price: newBook.numericPrice,
        badge: newBook.badge,
        image: newBook.image,
        author: newBook.author,
        icon: newBook.icon,
        edition: newBook.edition,
        drive_url: newBook.driveUrl,
        pdf_url: newBook.pdfUrl,
        date: newBook.date,
        active: newBook.active,
        sort_order: -1,
        created_at: nowIso,
        updated_at: nowIso,
      })
      .select()
      .single();
    return mapBookRow(unwrapSupabaseResult(res, 'createBook'));
  }

  initBooksStore();
  global[STORE_KEY].unshift(newBook);
  saveBooksToDisk();
  return newBook;
}

export async function updateBook(id, data) {
  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const updates = { updated_at: new Date().toISOString() };
    if (data.title !== undefined) updates.title = data.title;
    if (data.category !== undefined) updates.category = data.category;
    if (data.originalPrice !== undefined) updates.original_price = data.originalPrice;
    if (data.salePrice !== undefined) updates.sale_price = data.salePrice;
    if (data.numericPrice !== undefined) updates.numeric_price = parseFloat(data.numericPrice) || 0;
    if (data.badge !== undefined) updates.badge = data.badge;
    if (data.image !== undefined) updates.image = data.image;
    if (data.author !== undefined) updates.author = data.author;
    if (data.icon !== undefined) updates.icon = data.icon;
    if (data.edition !== undefined) updates.edition = data.edition;
    if (data.driveUrl !== undefined) updates.drive_url = data.driveUrl;
    if (data.pdfUrl !== undefined) updates.pdf_url = data.pdfUrl;
    if (data.date !== undefined) updates.date = data.date;
    if (data.active !== undefined) updates.active = Boolean(data.active);

    const res = await supabase
      .from('books')
      .update(updates)
      .eq('id', id)
      .select()
      .maybeSingle();
    return mapBookRow(unwrapSupabaseResult(res, 'updateBook'));
  }

  initBooksStore();
  const index = global[STORE_KEY].findIndex(b => b.id === id);
  if (index === -1) return null;
  global[STORE_KEY][index] = {
    ...global[STORE_KEY][index],
    ...data
  };
  saveBooksToDisk();
  return global[STORE_KEY][index];
}

export async function deleteBook(id) {
  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase.from('books').delete().eq('id', id).select('id');
    const deleted = unwrapSupabaseResult(res, 'deleteBook');
    return Array.isArray(deleted) && deleted.length > 0;
  }

  initBooksStore();
  const index = global[STORE_KEY].findIndex(b => b.id === id);
  if (index === -1) return false;
  global[STORE_KEY].splice(index, 1);
  saveBooksToDisk();
  return true;
}
