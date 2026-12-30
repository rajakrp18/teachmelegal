import crypto from 'crypto';
import { loadJsonArray, saveJsonArray } from './persistentJson';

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

export function findUserByEmail(email) {
  if (!email) return null;
  const users = initUsersStore();
  return users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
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

export function createUser({ name, email, password, phone, profession, targetExam, university, state, bio }) {
  initUsersStore();
  const normalizedEmail = email.trim().toLowerCase();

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
export function upsertGoogleUser({ name, email, picture = '', googleId = '' }) {
  initUsersStore();
  const normalizedEmail = email.trim().toLowerCase();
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

export function updateUserProfile(email, updates) {
  initUsersStore();
  const normalizedEmail = email.trim().toLowerCase();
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

export function changeUserPassword(email, currentPassword, newPassword) {
  initUsersStore();
  const normalizedEmail = String(email || '').trim().toLowerCase();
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

export function resetUserPasswordByEmail(email, newPassword) {
  initUsersStore();
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const index = global[STORE_KEY].findIndex(u => u.email.toLowerCase() === normalizedEmail);

  if (index === -1) {
    const err = new Error('User not found.');
    err.statusCode = 404;
    throw err;
  }

  return applyNewPassword(index, newPassword);
}

export function addOrderAndEnrollUser(email, order, items = []) {
  initUsersStore();
  const normalizedEmail = email.trim().toLowerCase();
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

export function getAllUsers() {
  return initUsersStore().map(u => sanitizeUser(u));
}
