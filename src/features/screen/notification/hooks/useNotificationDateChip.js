import { useCallback, useEffect, useRef, useState } from 'react';

const DATE_CHIP_HIDE_DELAY_MS = 1200;

export const useNotificationDateChip = ({ containerRef }) => {
  const [label, setLabel] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const hideTimerRef = useRef(null);

  const onScroll = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const containerTop = container.getBoundingClientRect().top;
    let topLabel = '';
    let topOffset = Infinity;
    container.querySelectorAll('[data-date-label]').forEach((element) => {
      const rect = element.getBoundingClientRect();
      if (rect.bottom <= containerTop || rect.top >= topOffset) return;
      topOffset = rect.top;
      topLabel = element.getAttribute('data-date-label');
    });
    if (topLabel) setLabel(topLabel);
    setIsVisible(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => setIsVisible(false), DATE_CHIP_HIDE_DELAY_MS);
  }, [containerRef]);

  useEffect(
    () => () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    },
    []
  );

  return { label, isVisible, onScroll };
};