import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { countPendingInRows, countUnreadInRow } from '../utils/notification.unread.count';

const INITIAL_SCROLL_DELAY_MS = 120;
const EMPTY_COUNTS = { alertCount: 0, replyCount: 0 };

const findCardElement = (container, notificationId) =>
  container?.querySelector(`[data-notification-id="${notificationId}"]`);

export const useNotificationUnreadAbove = ({ rows, containerRef, tabId, isLoading, skipInitialScroll }) => {
  const [visibleNotificationIds, setVisibleNotificationIds] = useState(() => new Set());
  const handledTabRef = useRef(null);
  const sawLoadingRef = useRef(false);

  useEffect(() => {
    handledTabRef.current = null;
    sawLoadingRef.current = false;
    setVisibleNotificationIds(new Set());
  }, [tabId]);

  useEffect(() => {
    if (isLoading) {
      sawLoadingRef.current = true;
      return;
    }
    if (!sawLoadingRef.current || handledTabRef.current === tabId || rows.length === 0) return;
    handledTabRef.current = tabId;
    if (skipInitialScroll) return;

    let oldestUnreadIndex = -1;
    rows.forEach((row, index) => {
      if (row.rowKind === 'item' && !row.item.isRead) oldestUnreadIndex = index;
    });
    if (oldestUnreadIndex <= 1) return;

    const oldestUnreadId = rows[oldestUnreadIndex].item._id;
    setTimeout(() => {
      findCardElement(containerRef.current, oldestUnreadId)?.scrollIntoView({ block: 'center' });
    }, INITIAL_SCROLL_DELAY_MS);
  }, [isLoading, rows, tabId, skipInitialScroll, containerRef]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        setVisibleNotificationIds((previousIds) => {
          const nextIds = new Set(previousIds);
          entries.forEach((entry) => {
            const notificationId = entry.target.getAttribute('data-notification-id');
            if (entry.isIntersecting) nextIds.add(notificationId);
            else nextIds.delete(notificationId);
          });
          return nextIds;
        });
      },
      { root: container }
    );
    container.querySelectorAll('[data-notification-id]').forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [rows, containerRef]);

  const visibleIndexes = useMemo(
    () =>
      rows.reduce(
        (indexes, row, index) =>
          row.rowKind === 'item' && visibleNotificationIds.has(row.item._id) ? [...indexes, index] : indexes,
        []
      ),
    [rows, visibleNotificationIds]
  );

  const firstVisibleIndex = visibleIndexes.length > 0 ? Math.min(...visibleIndexes) : 0;
  const lastVisibleIndex = visibleIndexes.length > 0 ? Math.max(...visibleIndexes) : -1;

  const unreadAboveCounts = useMemo(
    () => (lastVisibleIndex < 0 ? EMPTY_COUNTS : countPendingInRows(rows.slice(lastVisibleIndex + 1))),
    [rows, lastVisibleIndex]
  );

  const unreadBelowCounts = useMemo(
    () => countPendingInRows(rows.slice(0, firstVisibleIndex)),
    [rows, firstVisibleIndex]
  );

  const scrollToRow = useCallback(
    (row) => {
      findCardElement(containerRef.current, row.item._id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    },
    [containerRef]
  );

  const scrollToNextUnreadAbove = useCallback(() => {
    const targetRow = rows.find((row, index) => index > lastVisibleIndex && countUnreadInRow(row) > 0);
    if (targetRow) scrollToRow(targetRow);
  }, [rows, lastVisibleIndex, scrollToRow]);

  const scrollToNextUnreadBelow = useCallback(() => {
    for (let index = firstVisibleIndex - 1; index >= 0; index -= 1) {
      if (countUnreadInRow(rows[index]) > 0) {
        scrollToRow(rows[index]);
        return;
      }
    }
  }, [rows, firstVisibleIndex, scrollToRow]);

  return { unreadAboveCounts, unreadBelowCounts, scrollToNextUnreadAbove, scrollToNextUnreadBelow };
};