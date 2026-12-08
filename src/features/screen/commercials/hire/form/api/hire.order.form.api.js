import { apiRequest } from '@/features/core/network/api/api.request';
import { buildSearchUrl, extractSearchResult } from '@/shared/search/search.util';
import { SEARCH_SOURCES } from '@/shared/search/search.constant';

export const fetchLatestHireOrderRef = async () => {
  const response = await apiRequest(`/order/hire/check-latest-hire-order-ref`);
  return response.json();
};

export const getHireOrderByRef = async (refNo) => {
  const decodedRef = decodeURIComponent(refNo);
  const response = await apiRequest(`/order/hire/get-hire-order-by-ref/${decodedRef}`, 'GET');
  return response.json();
};

export const fetchCompanyDetails = async () => {
  const response = await apiRequest(`/order/hire/company-details`);
  return response.json();
};

export const submitHireOrderForApproval = async (hireOrderRef) =>
  apiRequest(`/order/hire/upload-hire-order`, 'POST', {
    hireOrderRef,
    uploadedBy: 'WORKSHOP_MANAGER',
    description: 'Hire order document generated from system',
    isAmendment: true,
  });

export const fetchHireOrderItemSuggestions = async ({ column, search, offset = 0 }) => {
  const response = await apiRequest(
    `/order/hire/item-suggestions?column=${encodeURIComponent(column)}&search=${encodeURIComponent(search)}&offset=${offset}`,
    'GET'
  );
  return response.json();
};

export const searchEquipmentByRegNo = async (term, limit = 20) => {
  const url = buildSearchUrl({ source: SEARCH_SOURCES.EQUIPMENT, q: term, page: 1, limit });
  const response = await apiRequest(url, 'GET');
  const responseJson = await response.json();
  return extractSearchResult(responseJson, SEARCH_SOURCES.EQUIPMENT).results;
};

export const fetchHireOrderPage = async (page = 1, limit = 20) => {
  const response = await apiRequest(`/order/hire/get-all-hire-orders?page=${page}&limit=${limit}`, 'GET');
  return response.json();
};

export const createOrUpdateHireOrder = async (endpoint, method, payload) => {
  const response = await apiRequest(endpoint, method, payload);
  return response.json();
};
