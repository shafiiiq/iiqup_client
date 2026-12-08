import { apiRequest } from '@/features/core/network/api/api.request';
import { readResponseBody } from '@/features/core/messaging/notification/api/notification.response';

export const markNotificationScopeRead = async (scope) => {
  await readResponseBody(await apiRequest('/notification/read-scope', 'PUT', scope), 'Failed to mark as read');
};