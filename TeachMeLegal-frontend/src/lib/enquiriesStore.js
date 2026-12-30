import { loadJsonArray, saveJsonArray } from './persistentJson';

const STORE_KEY = '__tmlEnquiriesStore';
const FILENAME = 'enquiries.json';

export const ENQUIRY_STATUSES = ['NEW', 'IN_PROGRESS', 'RESOLVED'];

function initEnquiriesStore() {
  return loadJsonArray(STORE_KEY, FILENAME, []);
}

function saveEnquiriesToDisk() {
  saveJsonArray(STORE_KEY, FILENAME, global[STORE_KEY] || []);
}

export function getAllEnquiries() {
  return initEnquiriesStore();
}

export function createEnquiry({ name, email, phone = '', subject, message }) {
  const list = initEnquiriesStore();
  const now = new Date().toISOString();

  const record = {
    id: `enq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: String(name || '').trim().slice(0, 120),
    email: String(email || '').trim().toLowerCase().slice(0, 160),
    phone: String(phone || '').trim().slice(0, 40),
    subject: String(subject || '').trim().slice(0, 200),
    message: String(message || '').trim().slice(0, 4000),
    status: 'NEW',
    adminNotes: '',
    createdAt: now,
    updatedAt: now,
  };

  list.unshift(record);
  saveEnquiriesToDisk();
  return record;
}

export function updateEnquiry(id, updates = {}) {
  const list = initEnquiriesStore();
  const idx = list.findIndex((item) => item.id === id);
  if (idx === -1) return null;

  const current = list[idx];
  const nextStatus = ENQUIRY_STATUSES.includes(updates.status)
    ? updates.status
    : current.status;

  const updated = {
    ...current,
    status: nextStatus,
    adminNotes:
      updates.adminNotes !== undefined
        ? String(updates.adminNotes).slice(0, 2000)
        : current.adminNotes || '',
    updatedAt: new Date().toISOString(),
  };

  list[idx] = updated;
  saveEnquiriesToDisk();
  return updated;
}

export function deleteEnquiry(id) {
  const list = initEnquiriesStore();
  const idx = list.findIndex((item) => item.id === id);
  if (idx === -1) return false;
  list.splice(idx, 1);
  saveEnquiriesToDisk();
  return true;
}
