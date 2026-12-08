import { useEffect, useState } from 'react';

const DOT_INTERVAL_MS = 400;
const MAX_DOT_COUNT = 3;

export const useLoadingDots = (isActive) => {
  const [dotCount, setDotCount] = useState(1);

  useEffect(() => {
    if (!isActive) {
      setDotCount(1);
      return undefined;
    }
    const intervalId = setInterval(() => setDotCount((currentCount) => (currentCount % MAX_DOT_COUNT) + 1), DOT_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [isActive]);

  return '.'.repeat(dotCount);
};