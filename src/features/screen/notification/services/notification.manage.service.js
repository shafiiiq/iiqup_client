import { apiRequest } from '@/features/core/network/api/api.request';
import { readResponseBody } from '@/features/core/messaging/notification/api/notification.response';

export const editNotificationText = async (notificationId, text, mentions, removedAttachmentPaths) => {
  const body = await readResponseBody(
    await apiRequest(`/notification/${notificationId}/text`, 'PUT', { text, mentions, removedAttachmentPaths }),
    'Failed to edit message'
  );
  return body.data;
};

export const deleteNotification = async (notificationId) => {
  await readResponseBody(await apiRequest(`/notification/${notificationId}`, 'DELETE'), 'Failed to delete message');
};

export const restoreNotification = async (notificationId) => {
  await readResponseBody(
    await apiRequest(`/notification/${notificationId}/restore`, 'PUT'),
    'Failed to restore message'
  );
};

export const editNotificationReplyText = async (replyId, text, mentions, removedAttachmentPaths) => {
  const body = await readResponseBody(
    await apiRequest(`/notification/replies/${replyId}/text`, 'PUT', { text, mentions, removedAttachmentPaths }),
    'Failed to edit reply'
  );
  return body.data;
};

export const deleteNotificationReply = async (replyId) => {
  await readResponseBody(await apiRequest(`/notification/replies/${replyId}`, 'DELETE'), 'Failed to delete reply');
};

export const restoreNotificationReply = async (replyId) => {
  await readResponseBody(
    await apiRequest(`/notification/replies/${replyId}/restore`, 'PUT'),
    'Failed to restore reply'
  );
};