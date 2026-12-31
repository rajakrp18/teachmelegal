import { loadJsonArray, saveJsonArray } from './persistentJson';

export const MAX_TESTIMONIALS = 6;

const GRADIENT_PALETTE = [
  'linear-gradient(135deg, #0f233c 0%, #1c3d66 100%)',
  'linear-gradient(135deg, #6e4f11 0%, #9b731d 100%)',
  'linear-gradient(135deg, #16372c 0%, #245746 100%)',
  'linear-gradient(135deg, #4b1822 0%, #742837 100%)',
  'linear-gradient(135deg, #1b2838 0%, #2e435d 100%)',
  'linear-gradient(135deg, #2b2740 0%, #433c63 100%)',
];

const INITIAL_TESTIMONIALS = [
  {
    id: 'test-1',
    name: 'Priyanka Kashyap',
    initials: 'PK',
    gradient: GRADIENT_PALETTE[0],
    role: 'LL.B Scholar • Delhi University',
    content:
      'What an Explanation!! Exceptionally good. Thank you so much sir. Tomorrow is my exam and just like many others I was overwhelmed, but your structured notes made every concept clear.',
    rating: 5,
    course: 'Constitutional Law',
    source: 'YouTube Video',
  },
  {
    id: 'test-2',
    name: 'Shruti Sharma',
    initials: 'SS',
    gradient: GRADIENT_PALETTE[1],
    role: 'Judicial Services Aspirant',
    content:
      'Thank you so much Prashant Sir. Jiski kitaab dekhne ka mann tak nahi karta usko aapne mere liye ekdam asaan kar diya. The statutory charts are pure gold for judiciary preparation.',
    rating: 5,
    course: 'Banking & Financial Law',
    source: 'YouTube Video',
  },
  {
    id: 'test-3',
    name: 'Anand Kashyap',
    initials: 'AK',
    gradient: GRADIENT_PALETTE[2],
    role: 'Law Student • 4th Year',
    content:
      'Sir I am a law student. I am really thankful to you sir for making complex legal history and IPC concepts so intuitive. It has been invaluable for me and my batchmates.',
    rating: 5,
    course: 'Legal History & Jurisprudence',
    source: 'YouTube Video',
  },
  {
    id: 'test-4',
    name: 'Vikramaditya Singh',
    initials: 'VS',
    gradient: GRADIENT_PALETTE[3],
    role: 'Judiciary Aspirant • UP PCS-J',
    content:
      'Advocate Prashant Jha sir explains case laws with real courtroom litigation examples. The best, most authoritative legal learning platform for competitive exam prep!',
    rating: 5,
    course: 'Indian Evidence Act',
    source: 'Verified Learner',
  },
  {
    id: 'test-5',
    name: 'Neha Verma',
    initials: 'NV',
    gradient: GRADIENT_PALETTE[4],
    role: 'CLAT PG Rankholder',
    content:
      'The subject-wise notes and revision charts are extremely helpful! Made my last-minute exam revision incredibly rapid and structured.',
    rating: 5,
    course: 'Criminal Major Acts',
    source: 'Verified Learner',
  },
  {
    id: 'test-6',
    name: 'Rohan Kapoor',
    initials: 'RK',
    gradient: GRADIENT_PALETTE[5],
    role: 'Junior Advocate • High Court',
    content:
      'Practical insights on drafting, bail jurisprudence, and writ petitions that university classes never cover. Essential training for every entering advocate!',
    rating: 5,
    course: 'Courtroom Practice & Drafting',
    source: 'Blog Comment',
  },
];

const STORE_KEY = '__tmlTestimonialsStore';
const FILENAME = 'testimonials.json';

function makeInitials(name) {
  return (
    String(name || '')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('') || 'LS'
  );
}

function initTestimonialsStore() {
  return loadJsonArray(STORE_KEY, FILENAME, INITIAL_TESTIMONIALS);
}

function saveTestimonialsToDisk() {
  saveJsonArray(STORE_KEY, FILENAME, global[STORE_KEY] || []);
}

export function getAllTestimonials() {
  return initTestimonialsStore();
}

export function getPublicTestimonials() {
  return initTestimonialsStore().slice(0, MAX_TESTIMONIALS);
}

export function createTestimonial(data) {
  const list = initTestimonialsStore();
  if (list.length >= MAX_TESTIMONIALS) {
    return {
      error: `Maximum of ${MAX_TESTIMONIALS} homepage cards allowed. Update or delete an existing card first.`,
      limitReached: true,
    };
  }

  const name = String(data?.name || '').trim().slice(0, 80);
  const content = String(data?.content || '').trim().slice(0, 600);
  if (!name || !content) {
    return { error: 'Learner name and testimonial comment text are required.' };
  }

  const item = {
    id: `test-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    initials: makeInitials(name),
    gradient: GRADIENT_PALETTE[list.length % GRADIENT_PALETTE.length],
    role: String(data?.role || 'Law Scholar').trim().slice(0, 90),
    content,
    rating: Math.min(5, Math.max(1, Math.round(Number(data?.rating) || 5))),
    course: String(data?.course || 'Indian Law').trim().slice(0, 80),
    source: String(data?.source || 'YouTube Video').trim().slice(0, 40),
    createdAt: new Date().toISOString(),
  };

  list.unshift(item);
  saveTestimonialsToDisk();
  return { item };
}

export function updateTestimonial(id, data) {
  const list = initTestimonialsStore();
  const idx = list.findIndex((t) => String(t.id) === String(id));
  if (idx === -1) return null;

  const current = list[idx];
  const nextName = data?.name !== undefined ? String(data.name).trim().slice(0, 80) : current.name;
  const nextContent = data?.content !== undefined ? String(data.content).trim().slice(0, 600) : current.content;
  if (!nextName || !nextContent) return null;

  list[idx] = {
    ...current,
    name: nextName,
    initials: makeInitials(nextName),
    role: data?.role !== undefined ? String(data.role).trim().slice(0, 90) : current.role,
    content: nextContent,
    rating: data?.rating !== undefined ? Math.min(5, Math.max(1, Math.round(Number(data.rating) || 5))) : current.rating,
    course: data?.course !== undefined ? String(data.course).trim().slice(0, 80) : current.course,
    source: data?.source !== undefined ? String(data.source).trim().slice(0, 40) : current.source,
    updatedAt: new Date().toISOString(),
  };

  saveTestimonialsToDisk();
  return list[idx];
}

export function deleteTestimonial(id) {
  const list = initTestimonialsStore();
  const idx = list.findIndex((t) => String(t.id) === String(id));
  if (idx === -1) return false;
  list.splice(idx, 1);
  saveTestimonialsToDisk();
  return true;
}
