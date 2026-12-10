import { apiRequest } from '@/features/core/network/api/api.request';

const readResponseData = async (response) => {
  const body = await response.json();
  if (!response.ok || !body.success) throw new Error(body.message || 'Mailbox request failed');
  return body.data;
};

export const fetchMailboxConnection = async () => readResponseData(await apiRequest('/mailbox/connection', 'GET'));

export const authorizeMailbox = async (code) =>
  readResponseData(await apiRequest('/mailbox/connection/authorize', 'POST', { code }));

export const fetchReplyCandidates = async ({ search }) =>
  readResponseData(await apiRequest(`/mailbox/replies?search=${encodeURIComponent(search)}`, 'GET'));

export const createMailboxDraft = async ({ sourceKey, documentId, replyToMessageId }) =>
  readResponseData(await apiRequest(`/mailbox/documents/${sourceKey}/draft`, 'POST', { documentId, replyToMessageId }));