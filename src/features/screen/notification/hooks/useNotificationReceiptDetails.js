import { useEffect, useState } from 'react';
import { fetchReceiptDetails } from '../services/notification.receipt.service';

export const useNotificationReceiptDetails = (target) => {
  const [details, setDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    setDetails(null);
    setHasFailed(false);
    if (!target) return undefined;
    let isCancelled = false;
    setIsLoading(true);
    fetchReceiptDetails(target)
      .then((result) => {
        if (!isCancelled) setDetails(result);
      })
      .catch((error) => {
        console.error('fetchReceiptDetails:', error);
        if (!isCancelled) setHasFailed(true);
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });
    return () => {
      isCancelled = true;
    };
  }, [target?.kind, target?.id]);

  return { details, isLoading, hasFailed };
};