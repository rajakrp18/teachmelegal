import { loadJsonArray, saveJsonArray } from './persistentJson';
import { getSupabaseAdmin, hasSupabaseServerConfig, unwrapSupabaseResult } from './supabaseServer';

const STORE_KEY = '__tmlEnquiriesStore';
const FILENAME = 'enquiries.json';

export const ENQUIRY_STATUSES = ['NEW', 'IN_PROGRESS', 'RESOLVED'];

function initEnquiriesStore() {
  return loadJsonArray(STORE_KEY, FILENAME, []);
}

function saveEnquiriesToDisk() {
  saveJsonArray(STORE_KEY, FILENAME, global[STORE_KEY] || []);
}

function mapEnquiryRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone || '',
    subject: row.subject || 'General Legal Enquiry',
    message: row.message,
    status: row.status || 'NEW',
    adminNotes: row.admin_notes || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at || row.created_at,
  };
}

export async function getAllEnquiries() {
  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase
      .from('enquiries')
      .select('*')
      .order('created_at', { ascending: false });
    return (unwrapSupabaseResult(res, 'getAllEnquiries') || []).map(mapEnquiryRow);
  }
  return initEnquiriesStore();
}

export async function createEnquiry({ name, email, phone = '', subject, message }) {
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

  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase
      .from('enquiries')
      .insert({
        id: record.id,
        name: record.name,
        email: record.email,
        phone: record.phone,
        subject: record.subject || 'General Legal Enquiry',
        message: record.message,
        status: record.status,
        admin_notes: record.adminNotes,
        created_at: record.createdAt,
        updated_at: record.updatedAt,
      })
      .select()
      .single();
    return mapEnquiryRow(unwrapSupabaseResult(res, 'createEnquiry'));
  }

  const list = initEnquiriesStore();
  list.unshift(record);
  saveEnquiriesToDisk();
  return record;
}

export async function updateEnquiry(id, updates = {}) {
  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const existingRes = await supabase.from('enquiries').select('*').eq('id', id).maybeSingle();
    const current = mapEnquiryRow(unwrapSupabaseResult(existingRes, 'updateEnquiryFind'));
    if (!current) return null;

    const nextStatus = ENQUIRY_STATUSES.includes(updates.status)
      ? updates.status
      : current.status;
    const nextNotes =
      updates.adminNotes !== undefined
        ? String(updates.adminNotes).slice(0, 2000)
        : current.adminNotes || '';

    const res = await supabase
      .from('enquiries')
      .update({
        status: nextStatus,
        admin_notes: nextNotes,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();
    return mapEnquiryRow(unwrapSupabaseResult(res, 'updateEnquiry'));
  }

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

export async function deleteEnquiry(id) {
  if (hasSupabaseServerConfig()) {
    const supabase = getSupabaseAdmin();
    const res = await supabase.from('enquiries').delete().eq('id', id).select('id');
    const deleted = unwrapSupabaseResult(res, 'deleteEnquiry');
    return Array.isArray(deleted) && deleted.length > 0;
  }

  const list = initEnquiriesStore();
  const idx = list.findIndex((item) => item.id === id);
  if (idx === -1) return false;
  list.splice(idx, 1);
  saveEnquiriesToDisk();
  return true;
}
