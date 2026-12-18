async function requestJson(url, options = {}) {
  const { headers = {}, ...rest } = options;
  const hasBody = rest.body !== undefined && rest.body !== null;
  const res = await fetch(url, {
    ...(hasBody || !AbortSignal.timeout ? {} : { signal: AbortSignal.timeout(8000) }),
    ...rest,
    headers: {
      ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
  });

  if (!res.ok) {
    let errorMessage = `API ${res.status}: ${res.statusText}`;
    try {
      const errBody = await res.json();
      if (errBody?.error) errorMessage = errBody.error;
    } catch {
      // Keep HTTP status fallback when body is not JSON
    }
    throw new Error(errorMessage);
  }
  return res.json();
}

export const apiClient = {
  health: () => requestJson('/api/health'),
  analyze: (rawText, customRules, signal) =>
    requestJson('/api/analyze', {
      method: 'POST',
      body: JSON.stringify({ rawText, customRules }),
      ...(signal ? { signal } : {}),
    }),
  getHistory: () => requestJson('/api/history'),
  getHistoryItem: (id) =>
    requestJson(`/api/history/${encodeURIComponent(id)}`),
  saveHistory: (payload) =>
    requestJson('/api/history', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateHistoryItem: (id, payload) =>
    requestJson(`/api/history/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteHistory: (id) =>
    requestJson(`/api/history/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  getRules: () => requestJson('/api/rules'),
  saveRules: (customRules) =>
    requestJson('/api/rules', {
      method: 'PUT',
      body: JSON.stringify({ customRules }),
    }),
};
