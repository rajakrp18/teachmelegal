import { loadJsonArray, saveJsonArray } from './persistentJson';

const STORE_KEY = '__blogsStore';
const FILENAME = 'blogs.json';

function initStore() {
  return loadJsonArray(STORE_KEY, FILENAME, []);
}

function saveToDisk() {
  saveJsonArray(STORE_KEY, FILENAME, global[STORE_KEY] || []);
}

export function getAllPosts(includeDrafts = false) {
  const posts = initStore();
  if (includeDrafts) return posts;
  return posts.filter(p => p.published);
}

export function getPostBySlug(slug) {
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

export function incrementPostViews(slugOrId) {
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

export function getPostById(id) {
  const posts = initStore();
  return posts.find(p => p.id === id);
}

export function createPost(data) {
  initStore();
  const newPost = {
    id: `post-${Date.now()}`,
    slug: data.slug || data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    category: data.category || 'Banking Law',
    categoryColor: data.categoryColor || '#cfa856',
    title: data.title,
    author: data.author || 'Advocate Prashant Jha',
    date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    readTime: data.readTime || '8 min read',
    comments: 0,
    views: data.views !== undefined ? (parseInt(data.views, 10) || 0) : 0,
    published: data.published !== false,
    excerpt: data.excerpt || (data.content ? data.content.replace(/<[^>]+>/g, '').slice(0, 140) + '...' : ''),
    content: data.content
  };
  global[STORE_KEY].unshift(newPost);
  saveToDisk();
  return newPost;
}

export function updatePost(id, data) {
  initStore();
  const index = global[STORE_KEY].findIndex(p => p.id === id);
  if (index === -1) return null;

  const currentPost = global[STORE_KEY][index];
  const updatedViews = data.views !== undefined ? (parseInt(data.views, 10) || 0) : (currentPost.views || 0);

  global[STORE_KEY][index] = {
    ...currentPost,
    ...data,
    views: updatedViews,
    updatedAt: new Date().toISOString()
  };
  saveToDisk();
  return global[STORE_KEY][index];
}

export function deletePost(id) {
  initStore();
  const index = global[STORE_KEY].findIndex(p => p.id === id);
  if (index === -1) return false;
  global[STORE_KEY].splice(index, 1);
  saveToDisk();
  return true;
}

export function getAnalyticsStats() {
  const posts = initStore();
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
