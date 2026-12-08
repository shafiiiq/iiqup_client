import { useCallback } from 'react';
import {
  deleteNotification,
  editNotificationText,
  restoreNotification,
} from '../services/notification.manage.service';

export const useNotificationManagement = ({ removeItem, restoreItem, updateItem, offerUndo }) => {
  const deleteOwnNotification = useCallback(
    async (item) => {
      if (!window.confirm('Do you want to delete this?')) return;
      removeItem(item._id);
      try {
        await deleteNotification(item._id);
        offerUndo({
          label: 'Message deleted',
          restore: async () => {
            await restoreNotification(item._id);
            restoreItem(item);
          },
        });
      } catch (error) {
        console.error('deleteOwnNotification:', error);
        restoreItem(item);
        window.alert(error instanceof Error ? error.message : 'Unable to delete');
      }
    },
    [removeItem, restoreItem, offerUndo]
  );

  const editOwnNotification = useCallback(
    async (item, text, mentionCodes, removedAttachmentPaths) => {
      const trimmedText = text.trim();
      if (trimmedText === item.body && removedAttachmentPaths.length === 0) return;
      const result = await editNotificationText(item._id, trimmedText, mentionCodes, removedAttachmentPaths);
      updateItem(item._id, {
        body: result.body,
        editedAt: result.editedAt,
        sourceAttachments: result.attachments,
        mentionNames: result.mentionNames,
      });
    },
    [updateItem]
  );

  return { deleteOwnNotification, editOwnNotification };
};