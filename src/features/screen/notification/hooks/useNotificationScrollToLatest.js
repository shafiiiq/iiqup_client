import { useEffect, useRef } from 'react';

const SCROLL_TO_LATEST_DELAY_MS = 100;

export const useNotificationScrollToLatest = ({ containerRef, trigger }) => {
  const previousTriggerRef = useRef(trigger);

  useEffect(() => {
    const isIncreased = trigger > previousTriggerRef.current;
    previousTriggerRef.current = trigger;
    if (!isIncreased) return undefined;
    const timerId = setTimeout(() => {
      containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }, SCROLL_TO_LATEST_DELAY_MS);
    return () => clearTimeout(timerId);
  }, [trigger, containerRef]);
};