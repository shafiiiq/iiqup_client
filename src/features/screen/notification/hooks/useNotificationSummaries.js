import { useCallback, useEffect, useRef, useState } from 'react';
import { useActivityCounts } from '@/features/core/messaging/notification/count/activity.count.store';
import { useUnreadCount } from '@/features/core/messaging/notification/count/unread.count.store';
import { notificationFeed } from '@/features/core/messaging/notification/feed/notification.feed';
import { NOTIFICATION_VIEW_MODES } from '../constants/notification.tabs';
import { fetchCategorySummaries, fetchPersonSummaries } from '../services/notification.summary.service';

const SUMMARY_RELOAD_DEBOUNCE_MS = 400;

export const useNotificationSummaries = (viewMode) => {
  const unreadCount = useUnreadCount();
  const activityCounts = useActivityCounts();
  const [categories, setCategories] = useState([]);
  const [people, setPeople] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const reloadTimerRef = useRef(null);

  const load = useCallback(
    async (shouldShowLoader) => {
      if (shouldShowLoader) setIsLoading(true);
      try {
        if (viewMode === NOTIFICATION_VIEW_MODES.CATEGORY) setCategories(await fetchCategorySummaries());
        else setPeople(await fetchPersonSummaries());
      } catch (error) {
        console.error('loadSummaries:', error);
      } finally {
        setIsLoading(false);
        setIsLoaded(true);
      }
    },
    [viewMode]
  );

  const reload = useCallback(() => load(false), [load]);

  const scheduleReload = useCallback(() => {
    if (reloadTimerRef.current) clearTimeout(reloadTimerRef.current);
    reloadTimerRef.current = setTimeout(() => load(false), SUMMARY_RELOAD_DEBOUNCE_MS);
  }, [load]);

  useEffect(() => {
    setIsLoaded(false);
    load(true);
    return () => {
      if (reloadTimerRef.current) clearTimeout(reloadTimerRef.current);
    };
  }, [load]);

  useEffect(() => notificationFeed.subscribe(scheduleReload), [scheduleReload]);

  useEffect(() => {
    scheduleReload();
  }, [unreadCount, activityCounts.mentions, activityCounts.replies, scheduleReload]);

  return { categories, people, isLoading, isLoaded, reload };
};