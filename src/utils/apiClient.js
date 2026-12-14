async function requestJson(url, options = {}) {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`API ${res.status}: ${res.statusText}`);
  }
  return res.json();
}

export const apiClient = {
  health: () => requestJson('/api/health'),
  analyze: (rawText, customRules) =>
    requestJson('/api/analyze', {
      method: 'POST',
      body: JSON.stringify({ rawText, customRules }),
    }),
  getHistory: () => requestJson('/api/history'),
  getHistoryItem: (id) =>
    requestJson(`/api/history/${encodeURIComponent(id)}`),
  saveHistory: (payload) =>
    requestJson('/api/history', {
      method: 'POST',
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
