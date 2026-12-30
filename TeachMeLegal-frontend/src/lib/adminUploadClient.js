/**
 * Upload a course/book image or PDF asset through the admin upload API and
 * return the public `/api/uploads/...` URL or throw a descriptive error.
 */
export async function uploadAdminAsset(file, folder) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folder);

  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    body: formData,
  });

  const rawText = await res.text();
  let data = null;
  try {
    data = JSON.parse(rawText);
  } catch {
    data = null;
  }

  if (!res.ok || !data?.success || !data?.url) {
    throw new Error(data?.error || `Failed to upload file (HTTP ${res.status}).`);
  }

  return data.url;
}
