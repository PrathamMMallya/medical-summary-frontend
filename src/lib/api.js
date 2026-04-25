// Base API URL (production-safe)
// - In production: VITE_API_URL = http://13.206.84.23:8000
// - In dev: Vite proxy can still be used if left empty

// IMPORTANT:
// Leave API as empty string so Vercel proxy works
const API = '';

/* ------------------ GET APIs ------------------ */

export async function fetchStats() {
  const res = await fetch(`${API}/api/stats/`);
  if (!res.ok) throw new Error('Failed to fetch stats');
  return res.json();
}

export async function fetchDocuments() {
  const res = await fetch(`${API}/api/documents/`);
  if (!res.ok) throw new Error('Failed to fetch documents');
  return res.json();
}

export async function fetchQueries() {
  const res = await fetch(`${API}/api/queries/`);
  if (!res.ok) throw new Error('Failed to fetch queries');
  return res.json();
}

export async function fetchSystemStatus() {
  const res = await fetch(`${API}/api/system-status/`);
  if (!res.ok) throw new Error('Failed to fetch status');
  return res.json();
}

/* ------------------ POST / UPLOAD ------------------ */

export async function uploadKnowledgeBase(title, file) {
  const formData = new FormData();
  formData.append('title', title);
  formData.append('document', file);

  const res = await fetch(`${API}/upload/`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) throw new Error('Upload failed');
  return res.json();
}

export async function summarizeUserDoc(file) {
  const formData = new FormData();
  formData.append('user_document', file);

  const res = await fetch(`${API}/summarize-user-doc/`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) throw new Error('Summarization failed');
  return res.json();
}

export async function submitQuery(queryText) {
  const formData = new FormData();
  formData.append('query', queryText);

  const res = await fetch(`${API}/query/`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) throw new Error('Query failed');
  return res.json();
}

/* ------------------ DELETE / CLEAR ------------------ */

export async function deleteDocument(docId) {
  const res = await fetch(`${API}/document/${docId}/delete/`, {
    method: 'POST',
  });

  if (!res.ok) throw new Error('Delete failed');
  return res.json();
}

export async function clearDatabase() {
  const res = await fetch(`${API}/clear-database/`, {
    method: 'POST',
  });

  if (!res.ok) throw new Error('Clear database failed');
  return res.json();
}
