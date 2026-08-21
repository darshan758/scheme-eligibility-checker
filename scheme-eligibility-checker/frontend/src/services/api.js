const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000/api';

async function handleResponse(res) {
  let body;
  try {
    body = await res.json();
  } catch (e) {
    throw new Error('The server returned an unexpected response.');
  }
  if (!res.ok || body.success === false) {
    throw new Error(body.message || 'Something went wrong.');
  }
  return body.data;
}

export async function fetchSchemes() {
  const res = await fetch(`${API_BASE}/schemes`);
  return handleResponse(res);
}

export async function fetchScheme(idOrSlug) {
  const res = await fetch(`${API_BASE}/schemes/${idOrSlug}`);
  return handleResponse(res);
}

export async function verifySingleDocument({ file, documentType, schemeId }) {
  const form = new FormData();
  form.append('file', file);
  form.append('documentType', documentType);
  if (schemeId) form.append('schemeId', schemeId);

  const res = await fetch(`${API_BASE}/documents/verify`, {
    method: 'POST',
    body: form,
  });
  return handleResponse(res);
}

/**
 * checkEligibility()
 * files: { [documentType]: File }
 */
export async function checkEligibility({ schemeId, formData, files }) {
  const form = new FormData();
  form.append('schemeId', schemeId);
  form.append('formData', JSON.stringify(formData));

  Object.entries(files).forEach(([type, file]) => {
    if (file) form.append(type, file);
  });

  const res = await fetch(`${API_BASE}/eligibility/check`, {
    method: 'POST',
    body: form,
  });
  return handleResponse(res);
}
