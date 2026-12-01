import { useCallback, useEffect, useRef } from 'react';
import { reserveDocumentDraft, saveDocumentDraft, discardDocumentDraft } from '../api/document.draft.api';

const AUTOSAVE_DELAY_MS = 1500;

export const useDocumentDraft = ({ basePath, isActive, snapshot }) => {
  const referenceRef = useRef(null);
  const snapshotRef = useRef(snapshot);
  const isFinishedRef = useRef(false);
  const timerRef = useRef(null);
  snapshotRef.current = snapshot;

  const persist = useCallback(async () => {
    if (!referenceRef.current || isFinishedRef.current) return false;
    try {
      const response = await saveDocumentDraft(basePath, {
        reference: referenceRef.current,
        payload: snapshotRef.current,
      });
      return response.ok;
    } catch (error) {
      console.error('[useDocumentDraft] persist:', error);
      return false;
    }
  }, [basePath]);

  const reserve = useCallback(async () => {
    const response = await reserveDocumentDraft(basePath);
    const body = await response.json();
    if (!response.ok || !body.success) throw new Error(body.message || 'Failed to reserve draft');
    referenceRef.current = body.data.reference;
    isFinishedRef.current = false;
    return body.data;
  }, [basePath]);

  const saveNow = useCallback(() => {
    clearTimeout(timerRef.current);
    return persist();
  }, [persist]);

  const markFinished = useCallback(() => {
    isFinishedRef.current = true;
    clearTimeout(timerRef.current);
  }, []);

  const discard = useCallback(async () => {
    markFinished();
    try {
      await discardDocumentDraft(basePath);
    } catch (error) {
      console.error('[useDocumentDraft] discard:', error);
    }
  }, [basePath, markFinished]);

  useEffect(() => {
    if (!isActive || !referenceRef.current || isFinishedRef.current) return undefined;
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(persist, AUTOSAVE_DELAY_MS);
    return () => clearTimeout(timerRef.current);
  }, [snapshot, isActive, persist]);

  useEffect(() => {
    if (!isActive) return undefined;
    const flush = () => {
      clearTimeout(timerRef.current);
      persist();
    };
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [isActive, persist]);

  return { reserve, saveNow, markFinished, discard };
};

export default useDocumentDraft;