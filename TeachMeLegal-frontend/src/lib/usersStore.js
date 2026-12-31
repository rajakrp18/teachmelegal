import crypto from 'crypto';
import { loadJsonArray, saveJsonArray } from './persistentJson';
import { getSupabaseAdmin, hasSupabaseServerConfig, unwrapSupabaseResult } from './supabaseServer';

const STORE_KEY = '__usersStore';
const FILENAME = 'users.json';

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, Buffer.from(salt, 'hex'), 100000, 32, 'sha256').toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, storedPasswordHash) {
  if (!storedPasswordHash || !storedPasswordHash.includes(':')) return false;
  try {
    const [salt, originalHash] = storedPasswordHash.split(':');
    const hash = crypto.pbkdf2Sync(password, Buffer.from(salt, 'hex'), 100000, 32, 'sha256').toString('hex');
    return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(originalHash, 'hex'));
  } catch (err) {
    console.error('Password verification error:', err);
    return false;
  }
}

export function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safeUser } = user;
  return {
    ...safeUser,
    hasPassword: Boolean(passwordHash),
  };
}

function initUsersStore() {
  return loadJsonArray(STORE_KEY, FILENAME, []);
}

function saveUsersToDisk() {
  saveJsonArray(STORE_KEY, FILENAME, global[STORE_KEY] || []);
}

function mapOrderRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    date: row.order_date || '',
    items: row.items_summary || '',
    itemsList: Array.isArray(row.items) ? row.items : [],
    amount: row.amount_display || '₹0.00',
    status: row.status || 'COMPLETED',
    razorpayOrderId: row.razorpay_order_id || '',
    razorpayPaymentId: row.razorpay_payment_id || '',
  };
}

function mapEnrollmentRow(row) {
  if (!row) return null;
  return {
    id: row.item_id,
    title: row.title,
    category: row.category || 'Study Material',
    image: row.image || '',
    pdfUrl: row.pdf_url || row.drive_url || '/books/sample.pdf',
    driveUrl: row.drive_url || '',
    enrolledDate: row.enrolled_date || '',
  };
}

function mapUserRow(row, enrolledCourses = [], orderHistory = []) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone || '',
    profession: row.profession || 'Law Student',
    targetExam: row.target_exam || 'Judicial Services Examination',
    university: row.university || '',
    yearOfStudy: row.year_of_study || 'Final Year',
    state: row.state || 'Delhi NCR',
    bio: row.bio || '',
    memberSince: row.member_since || '',
    role: row.role || 'ENROLLED SCHOLAR',
    passwordHash: row.password_hash ?? null,
    googleId: row.google_id || '',
    avatar: row.avatar || '',
    authProvider: row.auth_provider || 'email',
    enrolledCourses,
    orderHistory,
  };
}

async function hydrateSupabaseUser(supabase, userRow) {
  if (!userRow) return null;
  const [enrRes, ordRes] = await Promise.all([
    supabase
      .from('enrollments')
      .select('*')
      .eq('user_id', userRow.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('orders')
      .select('*')
      .eq('user_id', userRow.id)
      .order('created_at', { ascending: false }),
  ]);
  const enrolledCourses = (unwrapSupabaseResult(enrRes, 'hydrateEnrollments') || []).map(mapEnrollmentRow);
  const orderHistory = (unwrapSupabaseResult(ordRes, 'hydrateOrders') || []).map(mapOrderRow);
  return mapUserRow(userRow, enrolledCourses, orderHistory);
}

function userInsertPayload(user) {
  const nowIso = new Date().toISOString();
  return {
    id: user.id,
    name: user.name,
    email: String(user.email || '').trim().toLowerCase(),
    phone: user.phone || '',
    profession: user.profession || 'Law Student',
    target_exam: user.targetExam || 'Judicial Services Examination',
    university: user.university || '',
    year_of_study: user.yearOfStudy || 'Final Year',
    state: user.state || 'Delhi NCR',
    bio: user.bio || '',
    member_since: user.memberSince || '',
    role: user.role || 'ENROLLED SCHOLAR',
    password_hash: user.passwordHash ?? null,
    google_id: user.googleId || '',
    avatar: user.avatar || '',
    auth_provider: user.authProvider || 'email',
    created_at: nowIso,
    updated_at: nowIso,
  };
}

export async function findUserByEmail(email) {
  if (!email) return null;
  const normalized = email.trim().toLowerCase();
  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase.from('users').select('*').eq('email', normalized).maybeSingle();
    const row = unwrapSupabaseResult(res, 'findUserByEmail');
    return await hydrateSupabaseUser(supabase, row);
  }
  const users = initUsersStore();
  return users.find(u => u.email.toLowerCase() === normalized);
}

function buildScholarRecord({
  name,
  email,
  phone = '',
  profession = 'Law Student',
  targetExam = 'Judicial Services Examination',
  university = '',
  state = 'Delhi NCR',
  bio = '',
  passwordHash = null,
  googleId = '',
  avatar = '',
  authProvider = 'email',
}) {
  return {
    id: `usr-${Date.now()}`,
    name: (name || email.split('@')[0]).trim(),
    email: email.trim().toLowerCase(),
    phone,
    profession,
    targetExam,
    university,
    yearOfStudy: 'Final Year',
    state,
    bio,
    memberSince: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    role: 'ENROLLED SCHOLAR',
    passwordHash,
    googleId,
    avatar,
    authProvider,
    enrolledCourses: [],
    orderHistory: [],
  };
}

export async function createUser({ name, email, password, phone, profession, targetExam, university, state, bio }) {
  const normalizedEmail = email.trim().toLowerCase();

  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const existingRes = await supabase.from('users').select('id').eq('email', normalizedEmail).maybeSingle();
    if (unwrapSupabaseResult(existingRes, 'createUserCheck')) {
      const err = new Error('An account with this email already exists. Please sign in or continue with Google.');
      err.statusCode = 409;
      throw err;
    }

    const newUser = buildScholarRecord({
      name,
      email: normalizedEmail,
      phone: phone || '',
      profession: profession || 'Law Student',
      targetExam: targetExam || 'Judicial Services Examination',
      university: university || '',
      state: state || 'Delhi NCR',
      bio: bio || '',
      passwordHash: hashPassword(password),
      authProvider: 'email',
    });

    const insRes = await supabase
      .from('users')
      .insert(userInsertPayload(newUser))
      .select()
      .single();
    return sanitizeUser(mapUserRow(unwrapSupabaseResult(insRes, 'createUserInsert'), [], []));
  }

  initUsersStore();
  const existingIndex = global[STORE_KEY].findIndex(u => u.email.toLowerCase() === normalizedEmail);
  if (existingIndex !== -1) {
    const err = new Error('An account with this email already exists. Please sign in or continue with Google.');
    err.statusCode = 409;
    throw err;
  }

  const newUser = buildScholarRecord({
    name,
    email: normalizedEmail,
    phone: phone || '',
    profession: profession || 'Law Student',
    targetExam: targetExam || 'Judicial Services Examination',
    university: university || '',
    state: state || 'Delhi NCR',
    bio: bio || '',
    passwordHash: hashPassword(password),
    authProvider: 'email',
  });

  global[STORE_KEY].push(newUser);
  saveUsersToDisk();
  return sanitizeUser(newUser);
}

/**
 * Find or create a student scholar record from a verified Google OAuth profile.
 */
export async function upsertGoogleUser({ name, email, picture = '', googleId = '' }) {
  const normalizedEmail = email.trim().toLowerCase();

  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase.from('users').select('*').eq('email', normalizedEmail).maybeSingle();
    const existing = unwrapSupabaseResult(res, 'upsertGoogleUserFind');

    if (existing) {
      const updates = { updated_at: new Date().toISOString() };
      if ((!existing.name || existing.name === normalizedEmail.split('@')[0]) && name) {
        updates.name = name.trim();
      }
      if (googleId) updates.google_id = googleId;
      if (picture) updates.avatar = picture;
      updates.auth_provider = existing.password_hash ? 'email+google' : 'google';

      const updRes = await supabase
        .from('users')
        .update(updates)
        .eq('id', existing.id)
        .select()
        .single();
      const hydrated = await hydrateSupabaseUser(supabase, unwrapSupabaseResult(updRes, 'upsertGoogleUserUpdate'));
      return {
        user: sanitizeUser(hydrated),
        enrolledCourses: hydrated.enrolledCourses || [],
        orderHistory: hydrated.orderHistory || [],
        isNew: false,
      };
    }

    const newUser = buildScholarRecord({
      name: name || normalizedEmail.split('@')[0],
      email: normalizedEmail,
      passwordHash: null,
      googleId,
      avatar: picture,
      authProvider: 'google',
    });
    const insRes = await supabase
      .from('users')
      .insert(userInsertPayload(newUser))
      .select()
      .single();
    const created = mapUserRow(unwrapSupabaseResult(insRes, 'upsertGoogleUserInsert'), [], []);
    return {
      user: sanitizeUser(created),
      enrolledCourses: [],
      orderHistory: [],
      isNew: true,
    };
  }

  initUsersStore();
  const existingIndex = global[STORE_KEY].findIndex(u => u.email.toLowerCase() === normalizedEmail);

  if (existingIndex !== -1) {
    const existing = global[STORE_KEY][existingIndex];
    if ((!existing.name || existing.name === normalizedEmail.split('@')[0]) && name) {
      existing.name = name.trim();
    }
    if (googleId) existing.googleId = googleId;
    if (picture) existing.avatar = picture;
    existing.authProvider = existing.passwordHash ? 'email+google' : 'google';
    saveUsersToDisk();
    return {
      user: sanitizeUser(existing),
      enrolledCourses: existing.enrolledCourses || [],
      orderHistory: existing.orderHistory || [],
      isNew: false,
    };
  }

  const newUser = buildScholarRecord({
    name: name || normalizedEmail.split('@')[0],
    email: normalizedEmail,
    passwordHash: null,
    googleId,
    avatar: picture,
    authProvider: 'google',
  });

  global[STORE_KEY].push(newUser);
  saveUsersToDisk();
  return {
    user: sanitizeUser(newUser),
    enrolledCourses: [],
    orderHistory: [],
    isNew: true,
  };
}

export async function updateUserProfile(email, updates) {
  const normalizedEmail = email.trim().toLowerCase();

  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const fieldMap = {
      name: 'name',
      phone: 'phone',
      profession: 'profession',
      targetExam: 'target_exam',
      university: 'university',
      yearOfStudy: 'year_of_study',
      state: 'state',
      bio: 'bio',
    };
    const dbUpdates = { updated_at: new Date().toISOString() };
    for (const [jsField, dbCol] of Object.entries(fieldMap)) {
      if (updates[jsField] !== undefined) {
        dbUpdates[dbCol] = updates[jsField];
      }
    }
    const updRes = await supabase
      .from('users')
      .update(dbUpdates)
      .eq('email', normalizedEmail)
      .select()
      .maybeSingle();
    const row = unwrapSupabaseResult(updRes, 'updateUserProfile');
    if (!row) throw new Error('User not found.');
    const hydrated = await hydrateSupabaseUser(supabase, row);
    return sanitizeUser(hydrated);
  }

  initUsersStore();
  const index = global[STORE_KEY].findIndex(u => u.email.toLowerCase() === normalizedEmail);

  if (index === -1) {
    throw new Error('User not found.');
  }

  const allowedUpdates = [
    'name',
    'phone',
    'profession',
    'targetExam',
    'university',
    'yearOfStudy',
    'state',
    'bio'
  ];

  for (const field of allowedUpdates) {
    if (updates[field] !== undefined) {
      global[STORE_KEY][index][field] = updates[field];
    }
  }

  saveUsersToDisk();
  return sanitizeUser(global[STORE_KEY][index]);
}

function applyNewPassword(index, newPassword) {
  if (!newPassword || String(newPassword).length < 6) {
    const err = new Error('New password must be at least 6 characters.');
    err.statusCode = 400;
    throw err;
  }

  global[STORE_KEY][index].passwordHash = hashPassword(String(newPassword));
  if (global[STORE_KEY][index].authProvider === 'google') {
    global[STORE_KEY][index].authProvider = 'email+google';
  }
  saveUsersToDisk();
  return sanitizeUser(global[STORE_KEY][index]);
}

export async function changeUserPassword(email, currentPassword, newPassword) {
  const normalizedEmail = String(email || '').trim().toLowerCase();

  if (hasSupabaseServerConfig()) {
    if (!newPassword || String(newPassword).length < 6) {
      const err = new Error('New password must be at least 6 characters.');
      err.statusCode = 400;
      throw err;
    }
    const supabase = getSupabaseAdmin();
    const findRes = await supabase.from('users').select('*').eq('email', normalizedEmail).maybeSingle();
    const user = unwrapSupabaseResult(findRes, 'changeUserPasswordFind');
    if (!user) {
      const err = new Error('User not found.');
      err.statusCode = 404;
      throw err;
    }
    if (user.password_hash) {
      if (!currentPassword || !verifyPassword(currentPassword, user.password_hash)) {
        const err = new Error('Current password is incorrect.');
        err.statusCode = 401;
        throw err;
      }
    }
    const updRes = await supabase
      .from('users')
      .update({
        password_hash: hashPassword(String(newPassword)),
        auth_provider: user.auth_provider === 'google' ? 'email+google' : user.auth_provider,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id)
      .select()
      .single();
    const hydrated = await hydrateSupabaseUser(supabase, unwrapSupabaseResult(updRes, 'changeUserPasswordUpdate'));
    return sanitizeUser(hydrated);
  }

  initUsersStore();
  const index = global[STORE_KEY].findIndex(u => u.email.toLowerCase() === normalizedEmail);

  if (index === -1) {
    const err = new Error('User not found.');
    err.statusCode = 404;
    throw err;
  }

  const user = global[STORE_KEY][index];
  if (user.passwordHash) {
    if (!currentPassword || !verifyPassword(currentPassword, user.passwordHash)) {
      const err = new Error('Current password is incorrect.');
      err.statusCode = 401;
      throw err;
    }
  }

  return applyNewPassword(index, newPassword);
}

export async function resetUserPasswordByEmail(email, newPassword) {
  const normalizedEmail = String(email || '').trim().toLowerCase();

  if (hasSupabaseServerConfig()) {
    if (!newPassword || String(newPassword).length < 6) {
      const err = new Error('New password must be at least 6 characters.');
      err.statusCode = 400;
      throw err;
    }
    const supabase = getSupabaseAdmin();
    const findRes = await supabase.from('users').select('*').eq('email', normalizedEmail).maybeSingle();
    const user = unwrapSupabaseResult(findRes, 'resetPasswordFind');
    if (!user) {
      const err = new Error('User not found.');
      err.statusCode = 404;
      throw err;
    }
    const updRes = await supabase
      .from('users')
      .update({
        password_hash: hashPassword(String(newPassword)),
        auth_provider: user.auth_provider === 'google' ? 'email+google' : user.auth_provider,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id)
      .select()
      .single();
    const hydrated = await hydrateSupabaseUser(supabase, unwrapSupabaseResult(updRes, 'resetPasswordUpdate'));
    return sanitizeUser(hydrated);
  }

  initUsersStore();
  const index = global[STORE_KEY].findIndex(u => u.email.toLowerCase() === normalizedEmail);

  if (index === -1) {
    const err = new Error('User not found.');
    err.statusCode = 404;
    throw err;
  }

  return applyNewPassword(index, newPassword);
}

export async function addOrderAndEnrollUser(email, order, items = []) {
  const normalizedEmail = email.trim().toLowerCase();

  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const nowIso = new Date().toISOString();
    const findRes = await supabase.from('users').select('*').eq('email', normalizedEmail).maybeSingle();
    let userRow = unwrapSupabaseResult(findRes, 'addOrderFindUser');

    if (!userRow) {
      const newUser = buildScholarRecord({
        name: normalizedEmail.split('@')[0],
        email: normalizedEmail,
        passwordHash: null,
        authProvider: 'checkout',
      });
      const insUserRes = await supabase
        .from('users')
        .insert(userInsertPayload(newUser))
        .select()
        .single();
      userRow = unwrapSupabaseResult(insUserRes, 'addOrderCreateUser');
    }

    const amountPaise = Math.round(
      (parseFloat(String(order?.amount || '0').replace(/[^0-9.]/g, '')) || 0) * 100
    );
    const orderId = order?.id || `TML-ORD-${Date.now()}`;
    const ordRes = await supabase.from('orders').upsert(
      {
        id: orderId,
        user_id: userRow.id,
        user_email: normalizedEmail,
        order_date: order?.date || new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }),
        items_summary: order?.items || items.map(i => i.title).join(', '),
        items: Array.isArray(items) ? items : [],
        amount_display: order?.amount || '₹0.00',
        amount_paise: amountPaise,
        status: order?.status || 'COMPLETED',
        razorpay_order_id: order?.razorpayOrderId || '',
        razorpay_payment_id: order?.razorpayPaymentId || '',
        created_at: nowIso,
      },
      { onConflict: 'id' }
    );
    unwrapSupabaseResult(ordRes, 'addOrderInsert');

    const enrolledDate = new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
    for (const item of items) {
      const itemId = String(item.id || `item-${Date.now()}`);
      const enrRes = await supabase.from('enrollments').upsert(
        {
          id: `enr-${userRow.id}-${itemId}`,
          user_id: userRow.id,
          user_email: normalizedEmail,
          item_id: itemId,
          title: item.title,
          category: item.category || 'Study Material',
          image: item.image || '',
          pdf_url: item.pdfUrl || item.driveUrl || '/books/sample.pdf',
          drive_url: item.driveUrl || '',
          enrolled_date: enrolledDate,
          created_at: nowIso,
        },
        { onConflict: 'user_id,item_id', ignoreDuplicates: true }
      );
      unwrapSupabaseResult(enrRes, 'addEnrollmentUpsert');
    }

    const hydrated = await hydrateSupabaseUser(supabase, userRow);
    return {
      user: sanitizeUser(hydrated),
      enrolledCourses: hydrated.enrolledCourses,
      orderHistory: hydrated.orderHistory,
    };
  }

  initUsersStore();
  let index = global[STORE_KEY].findIndex(u => u.email.toLowerCase() === normalizedEmail);

  if (index === -1) {
    const user = buildScholarRecord({
      name: normalizedEmail.split('@')[0],
      email: normalizedEmail,
      passwordHash: null,
      authProvider: 'checkout',
    });
    global[STORE_KEY].push(user);
    index = global[STORE_KEY].length - 1;
  }

  if (!Array.isArray(global[STORE_KEY][index].enrolledCourses)) global[STORE_KEY][index].enrolledCourses = [];
  if (!Array.isArray(global[STORE_KEY][index].orderHistory)) global[STORE_KEY][index].orderHistory = [];

  global[STORE_KEY][index].orderHistory.unshift(order);

  for (const item of items) {
    const alreadyEnrolled = global[STORE_KEY][index].enrolledCourses.some(
      c => c.id === item.id || c.title === item.title
    );
    if (!alreadyEnrolled) {
      global[STORE_KEY][index].enrolledCourses.unshift({
        id: item.id || `item-${Date.now()}`,
        title: item.title,
        category: item.category || 'Study Material',
        image: item.image || '',
        pdfUrl: item.pdfUrl || item.driveUrl || '/books/sample.pdf',
        driveUrl: item.driveUrl || '',
        enrolledDate: new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })
      });
    }
  }

  saveUsersToDisk();
  return {
    user: sanitizeUser(global[STORE_KEY][index]),
    enrolledCourses: global[STORE_KEY][index].enrolledCourses,
    orderHistory: global[STORE_KEY][index].orderHistory
  };
}

export async function hasProcessedGatewayPayment(razorpayOrderId = '', razorpayPaymentId = '') {
  const cleanOrderId = String(razorpayOrderId || '').trim();
  const cleanPaymentId = String(razorpayPaymentId || '').trim();
  if (!cleanOrderId && !cleanPaymentId) return false;

  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const filters = [];
    if (cleanOrderId) filters.push(`razorpay_order_id.eq.${cleanOrderId}`);
    if (cleanPaymentId) filters.push(`razorpay_payment_id.eq.${cleanPaymentId}`);
    const res = await supabase
      .from('orders')
      .select('id')
      .or(filters.join(','))
      .limit(1);
    const rows = unwrapSupabaseResult(res, 'hasProcessedGatewayPayment');
    return Array.isArray(rows) && rows.length > 0;
  }

  const users = initUsersStore();
  for (const u of users) {
    for (const o of (u.orderHistory || [])) {
      if (cleanOrderId && o.razorpayOrderId === cleanOrderId) return true;
      if (cleanPaymentId && o.razorpayPaymentId === cleanPaymentId) return true;
    }
  }
  return false;
}

export async function getAllUsers() {
  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const [uRes, eRes, oRes] = await Promise.all([
      supabase.from('users').select('*').order('created_at', { ascending: false }),
      supabase.from('enrollments').select('*').order('created_at', { ascending: false }),
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
    ]);
    const userRows = unwrapSupabaseResult(uRes, 'getAllUsers') || [];
    const enrRows = unwrapSupabaseResult(eRes, 'getAllUsersEnrollments') || [];
    const ordRows = unwrapSupabaseResult(oRes, 'getAllUsersOrders') || [];

    const enrByUser = new Map();
    for (const r of enrRows) {
      if (!enrByUser.has(r.user_id)) enrByUser.set(r.user_id, []);
      enrByUser.get(r.user_id).push(mapEnrollmentRow(r));
    }

    const ordByUser = new Map();
    for (const r of ordRows) {
      if (!ordByUser.has(r.user_id)) ordByUser.set(r.user_id, []);
      ordByUser.get(r.user_id).push(mapOrderRow(r));
    }

    return userRows.map((u) =>
      sanitizeUser(mapUserRow(u, enrByUser.get(u.id) || [], ordByUser.get(u.id) || []))
    );
  }
  return initUsersStore().map(u => sanitizeUser(u));
}
