import { apiRequest } from './api';

export function getStatsSecteurs(dateDebut, dateFin) {
  const params = new URLSearchParams();
  if (dateDebut) params.append('dateDebut', dateDebut);
  if (dateFin) params.append('dateFin', dateFin);
  const query = params.toString() ? `?${params.toString()}` : '';
  return apiRequest(`/statistiques/secteurs${query}`);
}
