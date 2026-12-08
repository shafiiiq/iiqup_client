import { useCallback, useState } from 'react';

const SCROLL_TO_LATEST_VISIBLE_OFFSET = 400;

export const useNotificationScrollToLatestButton = ({ containerRef }) => {
  const [isVisible, setIsVisible] = useState(false);

  const onScroll = useCallback(() => {
    const container = containerRef.current;
    if (container) setIsVisible(Math.abs(container.scrollTop) > SCROLL_TO_LATEST_VISIBLE_OFFSET);
  }, [containerRef]);

  const scrollToLatest = useCallback(() => {
    containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [containerRef]);

  return { isVisible, onScroll, scrollToLatest };
};