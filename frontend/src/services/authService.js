import { apiRequest } from './api';

export function loginRequest(email, password) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function getMeRequest() {
  return apiRequest('/auth/me');
}
