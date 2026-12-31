import { loadJsonArray, saveJsonArray } from './persistentJson';
import { getAllPosts, updatePost } from './blogsStore';
import { getSupabaseAdmin, hasSupabaseServerConfig, unwrapSupabaseResult } from './supabaseServer';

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

function mapCommentRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    postTitle: row.post_title || '',
    name: row.name,
    initials: row.initials || makeInitials(row.name),
    email: row.email || '',
    website: row.website || '',
    comment: row.comment,
    date: row.date || 'Recently',
    status: row.status || 'APPROVED',
    createdAt: row.created_at,
    updatedAt: row.updated_at || row.created_at,
  };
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

async function syncBlogCommentCount(slug) {
  if (!slug) return;
  const counts = await getApprovedCommentCountMap();
  const approvedCount = counts[String(slug).trim().toLowerCase()] || 0;
  const posts = await getAllPosts(true);
  const matching = posts.find((p) => p.slug === slug);
  if (matching) {
    await updatePost(matching.id, { comments: approvedCount });
  }
}

export async function getPublicCommentsBySlug(slug) {
  const cleanSlug = String(slug || '').trim().toLowerCase();
  if (!cleanSlug) return [];

  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase
      .from('blog_comments')
      .select('*')
      .eq('slug', cleanSlug)
      .neq('status', 'HIDDEN')
      .order('created_at', { ascending: false });
    return (unwrapSupabaseResult(res, 'getPublicCommentsBySlug') || [])
      .map(mapCommentRow)
      .map(sanitizePublicComment);
  }

  const list = initCommentsStore();
  return list
    .filter((c) => String(c.slug || '').toLowerCase() === cleanSlug && c.status !== 'HIDDEN')
    .map(sanitizePublicComment);
}

export async function getAllCommentsAdmin() {
  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase
      .from('blog_comments')
      .select('*')
      .order('created_at', { ascending: false });
    return (unwrapSupabaseResult(res, 'getAllCommentsAdmin') || []).map(mapCommentRow);
  }
  return initCommentsStore();
}

export async function getApprovedCommentCountMap() {
  const list = hasSupabaseServerConfig()
    ? await (async () => {
        const supabase = getSupabaseAdmin();
        const res = await supabase
          .from('blog_comments')
          .select('slug, status')
          .neq('status', 'HIDDEN');
        return unwrapSupabaseResult(res, 'getApprovedCommentCountMap') || [];
      })()
    : initCommentsStore();

  const counts = {};
  for (const c of list) {
    if (c.status === 'HIDDEN') continue;
    const key = String(c.slug || '').trim().toLowerCase();
    if (!key) continue;
    counts[key] = (counts[key] || 0) + 1;
  }
  return counts;
}

export async function createBlogComment({ slug, postTitle = '', name, email, website = '', comment }) {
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

  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase
      .from('blog_comments')
      .insert({
        id: record.id,
        slug: record.slug,
        post_title: record.postTitle,
        name: record.name,
        initials: record.initials,
        email: record.email,
        website: record.website,
        comment: record.comment,
        date: record.date,
        status: record.status,
        created_at: record.createdAt,
        updated_at: record.createdAt,
      })
      .select()
      .single();
    const created = mapCommentRow(unwrapSupabaseResult(res, 'createBlogComment'));
    await syncBlogCommentCount(created.slug);
    return sanitizePublicComment(created);
  }

  const list = initCommentsStore();
  list.unshift(record);
  saveCommentsToDisk();
  await syncBlogCommentCount(record.slug);
  return sanitizePublicComment(record);
}

export async function updateCommentStatus(id, status) {
  const nextStatus = status === 'HIDDEN' ? 'HIDDEN' : 'APPROVED';

  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase
      .from('blog_comments')
      .update({ status: nextStatus, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .maybeSingle();
    const updated = mapCommentRow(unwrapSupabaseResult(res, 'updateCommentStatus'));
    if (!updated) return null;
    await syncBlogCommentCount(updated.slug);
    return updated;
  }

  const list = initCommentsStore();
  const idx = list.findIndex((c) => c.id === id);
  if (idx === -1) return null;

  list[idx] = { ...list[idx], status: nextStatus, updatedAt: new Date().toISOString() };
  saveCommentsToDisk();
  await syncBlogCommentCount(list[idx].slug);
  return list[idx];
}

export async function deleteBlogComment(id) {
  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase
      .from('blog_comments')
      .delete()
      .eq('id', id)
      .select('id, slug');
    const deleted = unwrapSupabaseResult(res, 'deleteBlogComment');
    if (!Array.isArray(deleted) || deleted.length === 0) return false;
    await syncBlogCommentCount(deleted[0].slug);
    return true;
  }

  const list = initCommentsStore();
  const idx = list.findIndex((c) => c.id === id);
  if (idx === -1) return false;
  const slug = list[idx].slug;
  list.splice(idx, 1);
  saveCommentsToDisk();
  await syncBlogCommentCount(slug);
  return true;
}
