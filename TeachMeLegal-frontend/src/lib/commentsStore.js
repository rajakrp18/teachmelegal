import { loadJsonArray, saveJsonArray } from './persistentJson';
import { getAllPosts, updatePost } from './blogsStore';

const STORE_KEY = '__tmlBlogCommentsStore';
const FILENAME = 'comments.json';

function initCommentsStore() {
  return loadJsonArray(STORE_KEY, FILENAME, []);
}

function saveCommentsToDisk() {
  saveJsonArray(STORE_KEY, FILENAME, global[STORE_KEY] || []);
}

function makeInitials(name) {
  return (
    String(name || '')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('') || 'S'
  );
}

export function sanitizePublicComment(c) {
  if (!c) return null;
  return {
    id: c.id,
    slug: c.slug,
    name: c.name,
    initials: c.initials || makeInitials(c.name),
    website: c.website || '',
    date: c.date || 'Recently',
    comment: c.comment,
    createdAt: c.createdAt,
  };
}

function syncBlogCommentCount(slug) {
  if (!slug) return;
  const list = initCommentsStore();
  const approvedCount = list.filter((c) => c.slug === slug && c.status !== 'HIDDEN').length;
  const posts = getAllPosts(true);
  const matching = posts.find((p) => p.slug === slug);
  if (matching) {
    updatePost(matching.id, { comments: approvedCount });
  }
}

export function getPublicCommentsBySlug(slug) {
  const cleanSlug = String(slug || '').trim().toLowerCase();
  if (!cleanSlug) return [];
  const list = initCommentsStore();
  return list
    .filter((c) => String(c.slug || '').toLowerCase() === cleanSlug && c.status !== 'HIDDEN')
    .map(sanitizePublicComment);
}

export function getAllCommentsAdmin() {
  return initCommentsStore();
}

export function getApprovedCommentCountMap() {
  const list = initCommentsStore();
  const counts = {};
  for (const c of list) {
    if (c.status === 'HIDDEN') continue;
    const key = String(c.slug || '').trim().toLowerCase();
    if (!key) continue;
    counts[key] = (counts[key] || 0) + 1;
  }
  return counts;
}

export function createBlogComment({ slug, postTitle = '', name, email, website = '', comment }) {
  const list = initCommentsStore();
  const now = new Date();
  const record = {
    id: `cmt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    slug: String(slug || '').trim().toLowerCase().slice(0, 200),
    postTitle: String(postTitle || '').trim().slice(0, 220),
    name: String(name || '').trim().slice(0, 80),
    initials: makeInitials(name),
    email: String(email || '').trim().toLowerCase().slice(0, 160),
    website: String(website || '').trim().slice(0, 240),
    comment: String(comment || '').trim().slice(0, 2000),
    date: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    status: 'APPROVED',
    createdAt: now.toISOString(),
  };

  list.unshift(record);
  saveCommentsToDisk();
  syncBlogCommentCount(record.slug);
  return sanitizePublicComment(record);
}

export function updateCommentStatus(id, status) {
  const list = initCommentsStore();
  const idx = list.findIndex((c) => c.id === id);
  if (idx === -1) return null;

  const nextStatus = status === 'HIDDEN' ? 'HIDDEN' : 'APPROVED';
  list[idx] = { ...list[idx], status: nextStatus, updatedAt: new Date().toISOString() };
  saveCommentsToDisk();
  syncBlogCommentCount(list[idx].slug);
  return list[idx];
}

export function deleteBlogComment(id) {
  const list = initCommentsStore();
  const idx = list.findIndex((c) => c.id === id);
  if (idx === -1) return false;
  const slug = list[idx].slug;
  list.splice(idx, 1);
  saveCommentsToDisk();
  syncBlogCommentCount(slug);
  return true;
}
