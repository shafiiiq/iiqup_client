import { useMemo } from 'react';
import { copyFirstImageAttachment, copyTextToClipboard } from '../utils/notification.clipboard';
import { shareTextWithAttachments } from '../utils/notification.attachment.share';

export const useNotificationTextActionItems = (target) =>
  useMemo(() => {
    if (!target) return [];
    const { text, attachments, onForward, onEdit, onDelete } = target;
    const hasImageAttachment = attachments.some((attachment) => attachment.mimeType?.startsWith('image/'));
    const items = [{ key: 'copy', label: 'Copy', onPress: () => copyTextToClipboard(text).catch(console.error) }];
    if (hasImageAttachment) {
      items.push({
        key: 'copy-image',
        label: 'Copy image',
        onPress: () => copyFirstImageAttachment(attachments).catch(console.error),
      });
    }
    items.push({
      key: 'share',
      label: 'Share',
      onPress: () => shareTextWithAttachments(text, attachments).catch(console.error),
    });
    if (onForward) items.push({ key: 'forward', label: 'Forward', onPress: onForward });
    if (onEdit) items.push({ key: 'edit', label: 'Edit', onPress: onEdit });
    if (onDelete) items.push({ key: 'delete', label: 'Delete', onPress: onDelete });
    return items;
  }, [target]);