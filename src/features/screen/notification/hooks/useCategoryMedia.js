import { useEffect, useRef, useState } from 'react';
import { fetchCategoryMedia } from '../services/notification.category.service';

export const useCategoryMedia = ({ categoryKey, isEnabled }) => {
  const [attachments, setAttachments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    if (!categoryKey || !isEnabled || hasLoadedRef.current) return undefined;
    let isCancelled = false;
    setIsLoading(true);
    fetchCategoryMedia(categoryKey)
      .then((foundAttachments) => {
        if (isCancelled) return;
        hasLoadedRef.current = true;
        setAttachments(foundAttachments);
      })
      .catch(console.error)
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });
    return () => {
      isCancelled = true;
    };
  }, [categoryKey, isEnabled]);

  return { attachments, isLoading };
};