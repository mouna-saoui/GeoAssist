import { apiRequest } from './api';

export function getSecteurs(activeOnly = false) {
  const query = activeOnly ? '?active=true' : '';
  return apiRequest(`/secteurs${query}`);
}

export function getSites() {
  return apiRequest('/sites');
}

export function createSite(siteData) {
  return apiRequest('/sites', {
    method: 'POST',
    body: JSON.stringify(siteData),
  });
}

export function updateSite(siteId, siteData) {
  return apiRequest(`/sites/${siteId}`, {
    method: 'PATCH',
    body: JSON.stringify(siteData),
  });
}
