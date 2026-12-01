import { apiRequest } from '@/features/core/network/api/api.request';

export const fetchMyDocumentDraft = (basePath) => apiRequest(basePath, 'GET');

export const reserveDocumentDraft = (basePath) => apiRequest(`${basePath}/reserve`, 'POST', {});

export const saveDocumentDraft = (basePath, { reference, payload }) =>
  apiRequest(basePath, 'PUT', { reference, payload });

export const discardDocumentDraft = (basePath) => apiRequest(basePath, 'DELETE');