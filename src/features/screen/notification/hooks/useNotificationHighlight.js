import { useEffect, useRef, useState } from 'react';

const HIGHLIGHT_DURATION_MS = 5800;
const SCROLL_DELAY_MS = 150;

export const useNotificationHighlight = ({ rows, hasMore, loadMore, navigationTarget }) => {
  const [highlightedNotificationId, setHighlightedNotificationId] = useState(null);
  const handledRequestKeyRef = useRef(null);
  const timersRef = useRef([]);

  useEffect(
    () => () => {
      timersRef.current.forEach(clearTimeout);
    },
    []
  );

  useEffect(() => {
    if (!navigationTarget || handledRequestKeyRef.current === navigationTarget.requestKey) return;

    const isTargetLoaded = rows.some(
      (row) => row.rowKind === 'item' && row.item._id === navigationTarget.notificationId
    );
    if (!isTargetLoaded) {
      if (hasMore) loadMore();
      return;
    }

    handledRequestKeyRef.current = navigationTarget.requestKey;

    if (navigationTarget.highlightCard) {
      setHighlightedNotificationId(navigationTarget.notificationId);
      timersRef.current.push(setTimeout(() => setHighlightedNotificationId(null), HIGHLIGHT_DURATION_MS));
    }

    timersRef.current.push(
      setTimeout(() => {
        document
          .querySelector(`[data-notification-id="${navigationTarget.notificationId}"]`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, SCROLL_DELAY_MS)
    );
  }, [navigationTarget, rows, hasMore, loadMore]);

  return { highlightedNotificationId };
};