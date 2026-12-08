import { useEffect, useState } from 'react';
import { fetchLikeDetails } from '../services/notification.like.details.service';

export const useNotificationLikeDetails = (target) => {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    setUsers([]);
    setHasFailed(false);
    if (!target) return undefined;
    let isCancelled = false;
    setIsLoading(true);
    fetchLikeDetails(target)
      .then((fetchedUsers) => {
        if (!isCancelled) setUsers(fetchedUsers);
      })
      .catch((error) => {
        console.error('fetchLikeDetails:', error);
        if (!isCancelled) setHasFailed(true);
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });
    return () => {
      isCancelled = true;
    };
  }, [target?.kind, target?.id]);

  return { users, isLoading, hasFailed };
};