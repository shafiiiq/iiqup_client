import { apiRequest } from '@/features/core/network/api/api.request';

const readResponseData = async (response) => {
  const body = await response.json();
  if (!response.ok || !body.success) throw new Error(body.message || 'Mailbox request failed');
  return body.data;
};

export const fetchMailboxConnection = async () => readResponseData(await apiRequest('/mailbox/connection', 'GET'));

export const authorizeMailbox = async (code) =>
  readResponseData(await apiRequest('/mailbox/connection/authorize', 'POST', { code }));

export const fetchReplyCandidates = async ({ sourceKey, documentId }) =>
  readResponseData(
    await apiRequest(`/mailbox/documents/${sourceKey}/replies?documentId=${encodeURIComponent(documentId)}`, 'GET')
  );

export const createMailboxDraft = async ({ sourceKey, documentId, replyToMessageId }) =>
  readResponseData(await apiRequest(`/mailbox/documents/${sourceKey}/draft`, 'POST', { documentId, replyToMessageId }));