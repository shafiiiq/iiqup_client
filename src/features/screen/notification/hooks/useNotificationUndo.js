import { useCallback, useEffect, useRef, useState } from 'react';
import { NOTIFICATION_UNDO_DURATION_MS } from '../constants/notification.undo';

export const useNotificationUndo = () => {
  const [entry, setEntry] = useState(null);
  const timerRef = useRef(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  const offer = useCallback(
    (nextEntry) => {
      clearTimer();
      setEntry(nextEntry);
      timerRef.current = setTimeout(() => setEntry(null), NOTIFICATION_UNDO_DURATION_MS);
    },
    [clearTimer]
  );

  const undo = useCallback(async () => {
    if (!entry) return;
    const currentEntry = entry;
    clearTimer();
    setEntry(null);
    try {
      await currentEntry.restore();
    } catch (error) {
      console.error('undoDelete:', error);
      window.alert(error instanceof Error ? error.message : 'Unable to undo');
    }
  }, [entry, clearTimer]);

  useEffect(() => clearTimer, [clearTimer]);

  return { entry, offer, undo };
};