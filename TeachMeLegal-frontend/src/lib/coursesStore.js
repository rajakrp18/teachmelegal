import { loadJsonArray, saveJsonArray } from './persistentJson';
import { getSupabaseAdmin, hasSupabaseServerConfig, unwrapSupabaseResult } from './supabaseServer';

const INITIAL_COURSES = [
  {
    id: "course-1",
    title: 'Criminal Law Fundamentals',
    category: 'Course',
    image: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=800',
    price: '₹499',
    numericPrice: 499,
    rating: '4.9',
    students: '2.5k',
    description: 'Comprehensive guide to criminal jurisprudence, IPC sections, procedure, and courtroom application by Advocate Prashant Jha.',
    date: 'Nov 2026',
    active: true
  },
  {
    id: "course-2",
    title: 'The Constitution Explained',
    category: 'Book',
    image: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&q=80&w=800',
    price: '₹249',
    numericPrice: 249,
    rating: '4.8',
    students: '5k+',
    description: 'Simplified breakdown of Fundamental Rights, Directive Principles, and Landmark Supreme Court Judgments.',
    date: 'Nov 2026',
    active: true
  },
  {
    id: "course-3",
    title: 'Corporate Law Masterclass',
    category: 'Course',
    image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=800',
    price: '₹899',
    numericPrice: 899,
    rating: '5.0',
    students: '1.2k',
    description: 'Master Company Law, NCLT proceedings, M&A basics, and Corporate Governance.',
    date: 'Oct 2026',
    active: true
  },
  {
    id: "course-4",
    title: 'Legal Drafting 101',
    category: 'Course',
    image: 'https://images.unsplash.com/photo-1450101499163-c8848c66cb85?auto=format&fit=crop&q=80&w=800',
    price: '₹599',
    numericPrice: 599,
    rating: '4.7',
    students: '3.1k',
    description: 'Learn practical drafting of Petitions, Writs, Plaints, Written Statements, and Legal Notices.',
    date: 'Oct 2026',
    active: true
  },
  {
    id: "course-5",
    title: 'Rights & Remedies',
    category: 'Book',
    image: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&q=80&w=800',
    price: '₹199',
    numericPrice: 199,
    rating: '4.9',
    students: '8k+',
    description: 'A handbook on Writ Jurisdiction under Article 32 & Article 226 of the Indian Constitution.',
    date: 'Sep 2026',
    active: true
  },
  {
    id: "course-6",
    title: 'Evidence Act Simplified',
    category: 'Course',
    image: 'https://images.unsplash.com/photo-1423592707957-3b212afa6733?auto=format&fit=crop&q=80&w=800',
    price: '₹699',
    numericPrice: 699,
    rating: '4.8',
    students: '1.8k',
    description: 'In-depth coverage of Indian Evidence Act, admissibility, confessions, and examination of witnesses.',
    date: 'Sep 2026',
    active: true
  }
];

const STORE_KEY = '__adminCoursesStore';
const FILENAME = 'courses.json';

function initCoursesStore() {
  return loadJsonArray(STORE_KEY, FILENAME, INITIAL_COURSES);
}

function saveCoursesToDisk() {
  saveJsonArray(STORE_KEY, FILENAME, global[STORE_KEY] || []);
}

function mapCourseRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    category: row.category || 'Course',
    image: row.image || '',
    price: row.price || '₹499',
    numericPrice: Number(row.numeric_price ?? 499),
    rating: row.rating || '4.8',
    students: row.students || '100+',
    description: row.description || '',
    driveUrl: row.drive_url || '',
    pdfUrl: row.pdf_url || '',
    date: row.date || '',
    active: row.active !== false,
  };
}

export async function getAllCourses() {
  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase
      .from('courses')
      .select('*')
      .order('created_at', { ascending: false })
      .order('sort_order', { ascending: true });
    return (unwrapSupabaseResult(res, 'getAllCourses') || []).map(mapCourseRow);
  }
  return initCoursesStore();
}

export async function getCourseById(id) {
  if (!id) return null;
  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase.from('courses').select('*').eq('id', id).maybeSingle();
    return mapCourseRow(unwrapSupabaseResult(res, 'getCourseById'));
  }
  return initCoursesStore().find(c => c.id === id) || null;
}

export async function createCourse(data) {
  const newCourse = {
    id: `course-${Date.now()}`,
    title: data.title,
    category: data.category || 'Course',
    image: data.image || 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=800',
    price: data.price ? (data.price.startsWith('$') || data.price.startsWith('₹') ? data.price : `₹${data.price}`) : '₹499',
    numericPrice: parseFloat(data.numericPrice || data.price?.replace(/[^0-9.]/g, '') || 499),
    rating: data.rating || '5.0',
    students: data.students || '100+',
    description: data.description || '',
    driveUrl: data.driveUrl || '',
    pdfUrl: data.pdfUrl || '',
    date: data.date || new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    active: data.active !== false
  };

  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const nowIso = new Date().toISOString();
    const res = await supabase
      .from('courses')
      .insert({
        id: newCourse.id,
        title: newCourse.title,
        category: newCourse.category,
        image: newCourse.image,
        price: newCourse.price,
        numeric_price: newCourse.numericPrice,
        rating: newCourse.rating,
        students: newCourse.students,
        description: newCourse.description,
        drive_url: newCourse.driveUrl,
        pdf_url: newCourse.pdfUrl,
        date: newCourse.date,
        active: newCourse.active,
        sort_order: -1,
        created_at: nowIso,
        updated_at: nowIso,
      })
      .select()
      .single();
    return mapCourseRow(unwrapSupabaseResult(res, 'createCourse'));
  }

  initCoursesStore();
  global[STORE_KEY].unshift(newCourse);
  saveCoursesToDisk();
  return newCourse;
}

export async function updateCourse(id, data) {
  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const updates = { updated_at: new Date().toISOString() };
    if (data.title !== undefined) updates.title = data.title;
    if (data.category !== undefined) updates.category = data.category;
    if (data.image !== undefined) updates.image = data.image;
    if (data.price !== undefined) updates.price = data.price;
    if (data.numericPrice !== undefined) updates.numeric_price = parseFloat(data.numericPrice) || 0;
    if (data.rating !== undefined) updates.rating = data.rating;
    if (data.students !== undefined) updates.students = data.students;
    if (data.description !== undefined) updates.description = data.description;
    if (data.driveUrl !== undefined) updates.drive_url = data.driveUrl;
    if (data.pdfUrl !== undefined) updates.pdf_url = data.pdfUrl;
    if (data.date !== undefined) updates.date = data.date;
    if (data.active !== undefined) updates.active = Boolean(data.active);

    const res = await supabase
      .from('courses')
      .update(updates)
      .eq('id', id)
      .select()
      .maybeSingle();
    return mapCourseRow(unwrapSupabaseResult(res, 'updateCourse'));
  }

  initCoursesStore();
  const index = global[STORE_KEY].findIndex(c => c.id === id);
  if (index === -1) return null;
  global[STORE_KEY][index] = {
    ...global[STORE_KEY][index],
    ...data
  };
  saveCoursesToDisk();
  return global[STORE_KEY][index];
}

export async function deleteCourse(id) {
  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase.from('courses').delete().eq('id', id).select('id');
    const deleted = unwrapSupabaseResult(res, 'deleteCourse');
    return Array.isArray(deleted) && deleted.length > 0;
  }

  initCoursesStore();
  const index = global[STORE_KEY].findIndex(c => c.id === id);
  if (index === -1) return false;
  global[STORE_KEY].splice(index, 1);
  saveCoursesToDisk();
  return true;
}
