import { loadJsonArray, saveJsonArray } from './persistentJson';
import { getSupabaseAdmin, hasSupabaseServerConfig, unwrapSupabaseResult } from './supabaseServer';
import { sanitizeRichHtml } from './htmlSanitizer';

const STORE_KEY = '__blogsStore';
const FILENAME = 'blogs.json';

function initStore() {
  return loadJsonArray(STORE_KEY, FILENAME, []);
}

function saveToDisk() {
  saveJsonArray(STORE_KEY, FILENAME, global[STORE_KEY] || []);
}

function mapBlogRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    category: row.category || 'Banking Law',
    categoryColor: row.category_color || '#cfa856',
    title: row.title,
    author: row.author || 'Advocate Prashant Jha',
    date: row.date || '',
    readTime: row.read_time || '8 min read',
    comments: Number(row.comments_count ?? 0),
    views: Number(row.views ?? 0),
    published: row.published !== false,
    tags: Array.isArray(row.tags) ? row.tags : [],
    excerpt: row.excerpt || '',
    content: row.content || '',
    image: row.image || '',
    pdfUrl: row.pdf_url || '',
    driveUrl: row.drive_url || '',
    updatedAt: row.updated_at || row.created_at,
  };
}

export async function getAllPosts(includeDrafts = false) {
  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    let query = supabase
      .from('blogs')
      .select('*')
      .order('created_at', { ascending: false });
    if (!includeDrafts) {
      query = query.eq('published', true);
    }
    const res = await query;
    return (unwrapSupabaseResult(res, 'getAllPosts') || []).map(mapBlogRow);
  }

  const posts = initStore();
  if (includeDrafts) return posts;
  return posts.filter(p => p.published);
}

export async function getPostBySlug(slug) {
  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    let res = await supabase.from('blogs').select('*').eq('slug', slug).maybeSingle();
    let row = unwrapSupabaseResult(res, 'getPostBySlug');
    if (
      !row &&
      (slug === 'why-teachmelegal-journey-making-law-simple' ||
        slug === 'why-teachmelegal-the-journey-of-making-law-simple')
    ) {
      res = await supabase
        .from('blogs')
        .select('*')
        .or('id.eq.post-6,slug.ilike.%why-teachmelegal%')
        .limit(1)
        .maybeSingle();
      row = unwrapSupabaseResult(res, 'getPostBySlugAlias');
    }
    return mapBlogRow(row);
  }

  const posts = initStore();
  let post = posts.find(p => p.slug === slug);
  if (!post) {
    if (
      slug === 'why-teachmelegal-journey-making-law-simple' ||
      slug === 'why-teachmelegal-the-journey-of-making-law-simple'
    ) {
      post = posts.find(p => p.id === 'post-6' || p.slug.includes('why-teachmelegal'));
    }
  }
  return post;
}

export async function incrementPostViews(slugOrId) {
  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    let res = await supabase
      .from('blogs')
      .select('*')
      .or(`slug.eq.${slugOrId},id.eq.${slugOrId}`)
      .limit(1)
      .maybeSingle();
    let row = unwrapSupabaseResult(res, 'incrementPostViewsFind');
    if (
      !row &&
      (slugOrId === 'why-teachmelegal-journey-making-law-simple' ||
        slugOrId === 'why-teachmelegal-the-journey-of-making-law-simple')
    ) {
      res = await supabase
        .from('blogs')
        .select('*')
        .or('id.eq.post-6,slug.ilike.%why-teachmelegal%')
        .limit(1)
        .maybeSingle();
      row = unwrapSupabaseResult(res, 'incrementPostViewsAlias');
    }
    if (!row) return null;

    const nextViews = (Number(row.views) || 0) + 1;
    const updRes = await supabase
      .from('blogs')
      .update({ views: nextViews })
      .eq('id', row.id)
      .select()
      .single();
    return mapBlogRow(unwrapSupabaseResult(updRes, 'incrementPostViewsUpdate'));
  }

  const posts = initStore();
  let post = posts.find(p => p.slug === slugOrId || p.id === slugOrId);
  if (
    !post &&
    (slugOrId === 'why-teachmelegal-journey-making-law-simple' ||
      slugOrId === 'why-teachmelegal-the-journey-of-making-law-simple')
  ) {
    post = posts.find(p => p.id === 'post-6' || p.slug.includes('why-teachmelegal'));
  }
  if (post) {
    post.views = (Number(post.views) || 0) + 1;
    saveToDisk();
    return post;
  }
  return null;
}

export async function getPostById(id) {
  if (!id) return null;
  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase.from('blogs').select('*').eq('id', id).maybeSingle();
    return mapBlogRow(unwrapSupabaseResult(res, 'getPostById'));
  }
  const posts = initStore();
  return posts.find(p => p.id === id);
}

export async function createPost(data) {
  const baseSlug =
    String(data.slug || data.title || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || `article-${Date.now()}`;

  const newPost = {
    id: `post-${Date.now()}`,
    slug: baseSlug,
    category: data.category || 'Banking Law',
    categoryColor: data.categoryColor || '#cfa856',
    title: data.title,
    author: data.author || 'Advocate Prashant Jha',
    date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    readTime: data.readTime || '8 min read',
    comments: 0,
    views: data.views !== undefined ? (parseInt(data.views, 10) || 0) : 0,
    published: data.published !== false,
    tags: Array.isArray(data.tags) ? data.tags : [],
    excerpt: data.excerpt || (data.content ? data.content.replace(/<[^>]+>/g, '').slice(0, 140) + '...' : ''),
    content: sanitizeRichHtml(data.content || ''),
    image: data.image || '',
    pdfUrl: data.pdfUrl || '',
    driveUrl: data.driveUrl || '',
  };

  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const existingSlug = await supabase
      .from('blogs')
      .select('id')
      .eq('slug', newPost.slug)
      .maybeSingle();
    if (existingSlug?.data) {
      newPost.slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
    }
    const nowIso = new Date().toISOString();
    const res = await supabase
      .from('blogs')
      .insert({
        id: newPost.id,
        slug: newPost.slug,
        category: newPost.category,
        category_color: newPost.categoryColor,
        title: newPost.title,
        author: newPost.author,
        date: newPost.date,
        read_time: newPost.readTime,
        comments_count: 0,
        views: newPost.views,
        published: newPost.published,
        tags: newPost.tags,
        excerpt: newPost.excerpt,
        content: newPost.content,
        image: newPost.image,
        pdf_url: newPost.pdfUrl,
        drive_url: newPost.driveUrl,
        created_at: nowIso,
        updated_at: nowIso,
      })
      .select()
      .single();
    return mapBlogRow(unwrapSupabaseResult(res, 'createPost'));
  }

  initStore();
  global[STORE_KEY].unshift(newPost);
  saveToDisk();
  return newPost;
}

export async function updatePost(id, data) {
  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const updates = { updated_at: new Date().toISOString() };
    if (data.slug !== undefined) updates.slug = data.slug;
    if (data.category !== undefined) updates.category = data.category;
    if (data.categoryColor !== undefined) updates.category_color = data.categoryColor;
    if (data.title !== undefined) updates.title = data.title;
    if (data.author !== undefined) updates.author = data.author;
    if (data.date !== undefined) updates.date = data.date;
    if (data.readTime !== undefined) updates.read_time = data.readTime;
    if (data.comments !== undefined) updates.comments_count = parseInt(data.comments, 10) || 0;
    if (data.views !== undefined) updates.views = parseInt(data.views, 10) || 0;
    if (data.published !== undefined) updates.published = Boolean(data.published);
    if (data.tags !== undefined) updates.tags = Array.isArray(data.tags) ? data.tags : [];
    if (data.excerpt !== undefined) updates.excerpt = data.excerpt;
    if (data.content !== undefined) updates.content = sanitizeRichHtml(data.content);
    if (data.image !== undefined) updates.image = data.image;
    if (data.pdfUrl !== undefined) updates.pdf_url = data.pdfUrl;
    if (data.driveUrl !== undefined) updates.drive_url = data.driveUrl;

    const res = await supabase
      .from('blogs')
      .update(updates)
      .eq('id', id)
      .select()
      .maybeSingle();
    return mapBlogRow(unwrapSupabaseResult(res, 'updatePost'));
  }

  initStore();
  const index = global[STORE_KEY].findIndex(p => p.id === id);
  if (index === -1) return null;

  const currentPost = global[STORE_KEY][index];
  const updatedViews = data.views !== undefined ? (parseInt(data.views, 10) || 0) : (currentPost.views || 0);
  const nextContent = data.content !== undefined ? sanitizeRichHtml(data.content) : currentPost.content;

  global[STORE_KEY][index] = {
    ...currentPost,
    ...data,
    content: nextContent,
    views: updatedViews,
    updatedAt: new Date().toISOString()
  };
  saveToDisk();
  return global[STORE_KEY][index];
}

export async function deletePost(id) {
  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase.from('blogs').delete().eq('id', id).select('id');
    const deleted = unwrapSupabaseResult(res, 'deletePost');
    return Array.isArray(deleted) && deleted.length > 0;
  }

  initStore();
  const index = global[STORE_KEY].findIndex(p => p.id === id);
  if (index === -1) return false;
  global[STORE_KEY].splice(index, 1);
  saveToDisk();
  return true;
}

export async function getAnalyticsStats() {
  const posts = await getAllPosts(false);
  const totalViews = posts.reduce((acc, p) => acc + (Number(p.views) || 0), 0);
  const totalBlogs = posts.length;
  const publishedBlogs = posts.filter(p => p.published).length;
  const draftBlogs = posts.filter(p => !p.published).length;

  const topPosts = [...posts].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 5);

  const categories = {};
  posts.forEach(p => {
    categories[p.category] = (categories[p.category] || 0) + 1;
  });

  return {
    totalViews,
    totalBlogs,
    publishedBlogs,
    draftBlogs,
    topPosts,
    categories,
    recentTraffic: [
      { day: 'Mon', views: 320 },
      { day: 'Tue', views: 450 },
      { day: 'Wed', views: 510 },
      { day: 'Thu', views: 490 },
      { day: 'Fri', views: 680 },
      { day: 'Sat', views: 720 },
      { day: 'Sun', views: 890 }
    ]
  };
}
