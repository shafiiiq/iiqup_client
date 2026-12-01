import { useEffect, useState } from 'react';
import { fetchMyDocumentDraft } from '../api/document.draft.api';

export const useMyDocumentDraft = (basePath) => {
  const [draft, setDraft] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const response = await fetchMyDocumentDraft(basePath);
        const body = await response.json();
        if (!cancelled && response.ok && body.success) setDraft(body.data);
      } catch (error) {
        console.error('[useMyDocumentDraft] load:', error);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [basePath]);

  return { draft };
};

export default useMyDocumentDraft;