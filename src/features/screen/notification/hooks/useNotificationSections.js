import { useMemo } from 'react';
import { formatNotificationDateLabel } from '../utils/notification.date.label';

export const useNotificationSections = (items, unreadAnchor) =>
  useMemo(() => {
    const rows = [];
    let currentLabel = '';
    items.forEach((item) => {
      const label = formatNotificationDateLabel(item.lastActivityAt);
      if (currentLabel && label !== currentLabel) {
        rows.push({ rowKind: 'label', id: `label-${currentLabel}`, label: currentLabel });
      }
      currentLabel = label;
      rows.push({ rowKind: 'item', id: item._id, item });
      if (unreadAnchor && item._id === unreadAnchor.notificationId) {
        rows.push({ rowKind: 'unreadDivider', id: 'unread-divider', count: unreadAnchor.count });
      }
    });
    if (currentLabel) rows.push({ rowKind: 'label', id: `label-${currentLabel}`, label: currentLabel });
    return rows;
  }, [items, unreadAnchor]);