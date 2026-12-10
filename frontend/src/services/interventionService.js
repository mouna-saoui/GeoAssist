import { apiRequest } from './api';

export function getInterventions(filters = {}) {
  const params = new URLSearchParams();
  if (filters.status) params.append('status', filters.status);
  if (filters.secteur) params.append('secteur', filters.secteur);
  const query = params.toString() ? `?${params.toString()}` : '';
  return apiRequest(`/interventions${query}`);
}

export function getProches(rayon) {
  return apiRequest(`/interventions/proches?rayon=${encodeURIComponent(rayon)}`);
}

export function createIntervention(data) {
  return apiRequest('/interventions', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function getInterventionById(id) {
  return apiRequest(`/interventions/${id}`);
}

export function prendreEnCharge(id, rayon) {
  return apiRequest(`/interventions/${id}/prise-en-charge`, {
    method: 'PATCH',
    body: JSON.stringify({ rayon }),
  });
}

export function updateInterventionStatut(id, status) {
  return apiRequest(`/interventions/${id}/statut`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function addInterventionNote(id, text) {
  return apiRequest(`/interventions/${id}/notes`, {
    method: 'POST',
    body: JSON.stringify({ text }),
  });
}
