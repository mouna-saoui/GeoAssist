export function getStoredToken() {
  return localStorage.getItem('geoassist_token') || sessionStorage.getItem('geoassist_token');
}

export async function apiRequest(endpoint, options = {}) {
  const token = getStoredToken();

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`/api${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(data?.message || 'Une erreur est survenue');
    error.status = response.status;
    throw error;
  }

  return data;
}
