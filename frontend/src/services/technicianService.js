import { apiRequest } from './api';

export function updateTechnicianPosition(location) {
  return apiRequest('/techniciens/me/position', {
    method: 'PATCH',
    body: JSON.stringify({ location }),
  });
}

export function updateTechnicianAvailability(availability) {
  return apiRequest('/techniciens/me/disponibilite', {
    method: 'PATCH',
    body: JSON.stringify({ availability }),
  });
}
