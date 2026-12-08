import { useEffect, useState } from 'react';

export const useNotificationUnreadAnchor = ({ items, tabId, isLoading, isEnabled }) => {
  const [anchor, setAnchor] = useState(null);

  useEffect(() => {
    setAnchor(null);
  }, [tabId]);

  useEffect(() => {
    if (anchor || isLoading || !isEnabled) return;
    const unreadItems = items.filter((item) => !item.isRead);
    if (unreadItems.length === 0) return;
    setAnchor({ notificationId: unreadItems[unreadItems.length - 1]._id, count: unreadItems.length });
  }, [anchor, items, isLoading, isEnabled]);

  return anchor;
};