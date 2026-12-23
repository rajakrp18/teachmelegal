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
  return safeUser;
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

export function createUser({ name, email, password, phone, profession, targetExam, university, state, bio }) {
  initUsersStore();
  const normalizedEmail = email.trim().toLowerCase();

  const existingIndex = global[STORE_KEY].findIndex(u => u.email.toLowerCase() === normalizedEmail);
  if (existingIndex !== -1) {
    global[STORE_KEY][existingIndex].name = name.trim();
    if (phone) global[STORE_KEY][existingIndex].phone = phone;
    global[STORE_KEY][existingIndex].passwordHash = hashPassword(password);
    saveUsersToDisk();
    return sanitizeUser(global[STORE_KEY][existingIndex]);
  }

  const newUser = {
    id: `usr-${Date.now()}`,
    name: name.trim(),
    email: normalizedEmail,
    phone: phone || '',
    profession: profession || 'Law Student',
    targetExam: targetExam || 'Judicial Services Examination',
    university: university || '',
    yearOfStudy: 'Final Year',
    state: state || 'Delhi NCR',
    bio: bio || '',
    memberSince: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    role: 'ENROLLED SCHOLAR',
    passwordHash: hashPassword(password),
    enrolledCourses: [],
    orderHistory: []
  };

  global[STORE_KEY].push(newUser);
  saveUsersToDisk();
  return sanitizeUser(newUser);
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

export function addOrderAndEnrollUser(email, order, items = []) {
  initUsersStore();
  const normalizedEmail = email.trim().toLowerCase();
  let index = global[STORE_KEY].findIndex(u => u.email.toLowerCase() === normalizedEmail);

  if (index === -1) {
    const user = {
      id: `usr-${Date.now()}`,
      name: normalizedEmail.split('@')[0],
      email: normalizedEmail,
      phone: '',
      profession: 'Law Student',
      targetExam: 'Judicial Services Examination',
      university: '',
      yearOfStudy: 'Final Year',
      state: 'Delhi NCR',
      bio: '',
      memberSince: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      role: 'ENROLLED SCHOLAR',
      passwordHash: hashPassword('password123'),
      enrolledCourses: [],
      orderHistory: []
    };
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
