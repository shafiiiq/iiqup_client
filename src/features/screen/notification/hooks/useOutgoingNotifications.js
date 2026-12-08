import { useCallback, useEffect, useRef, useState } from 'react';
import { OUTGOING_SENT_VISIBLE_MS } from '../constants/notification.outgoing';
import { deliverOutgoingPayload } from '../services/notification.outgoing.delivery';
import { readCurrentUserActor } from '../utils/notification.current.actor';
import { buildFilledDistributionText } from '../utils/notification.distribution.fields';
import { buildOutgoingNotification } from '../utils/notification.outgoing.builders';
import { createOutgoingId } from '../utils/notification.outgoing.utils';

export const useOutgoingNotifications = ({ onDelivered }) => {
  const [items, setItems] = useState([]);
  const payloadsRef = useRef({});
  const timersRef = useRef(new Set());
  const onDeliveredRef = useRef(onDelivered);
  onDeliveredRef.current = onDelivered;

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach(clearTimeout);
      timers.clear();
    };
  }, []);

  const updateOutgoing = useCallback((pendingId, patch) => {
    setItems((previousItems) =>
      previousItems.map((item) =>
        item._id === pendingId && item.outgoing ? { ...item, outgoing: { ...item.outgoing, ...patch } } : item
      )
    );
  }, []);

  const discard = useCallback((pendingId) => {
    delete payloadsRef.current[pendingId];
    setItems((previousItems) => previousItems.filter((item) => item._id !== pendingId));
  }, []);

  const deliver = useCallback(
    async (pendingId) => {
      const payload = payloadsRef.current[pendingId];
      if (!payload) return;
      updateOutgoing(pendingId, { status: 'sending', progress: 0, errorMessage: null, startedAt: Date.now() });
      try {
        await deliverOutgoingPayload(payload, pendingId, (progress) => updateOutgoing(pendingId, { progress }));
        updateOutgoing(pendingId, { status: 'sent', progress: 1, errorMessage: null });
        const timerId = setTimeout(async () => {
          timersRef.current.delete(timerId);
          try {
            await onDeliveredRef.current();
          } catch (error) {
            console.error('onDelivered:', error);
          }
          discard(pendingId);
        }, OUTGOING_SENT_VISIBLE_MS);
        timersRef.current.add(timerId);
      } catch (error) {
        console.error('deliverOutgoingNotification:', error);
        updateOutgoing(pendingId, {
          status: 'failed',
          errorMessage: error instanceof Error ? error.message : 'Failed to send',
        });
      }
    },
    [updateOutgoing, discard]
  );

  const isEditable = useCallback((pendingId) => Boolean(payloadsRef.current[pendingId]), []);

  const readDistributionText = useCallback(
    (pendingId) => payloadsRef.current[pendingId]?.distribution?.text ?? null,
    []
  );

  const editPendingDistribution = useCallback(
    (pendingId, text) => {
      const payload = payloadsRef.current[pendingId];
      if (!payload?.distribution) return;
      payloadsRef.current[pendingId] = { ...payload, distribution: { ...payload.distribution, text } };
      setItems((previousItems) =>
        previousItems.map((item) =>
          item._id === pendingId
            ? { ...item, body: buildFilledDistributionText(payload.distribution.definition.fields, text) }
            : item
        )
      );
      deliver(pendingId);
    },
    [deliver]
  );

  const editPending = useCallback(
    (pendingId, text, mentionCodes) => {
      const payload = payloadsRef.current[pendingId];
      if (!payload || payload.distribution) return;
      const trimmedText = text.trim();
      payloadsRef.current[pendingId] = {
        ...payload,
        text: trimmedText,
        mentionCodes: [...new Set([...payload.mentionCodes, ...mentionCodes])],
      };
      setItems((previousItems) =>
        previousItems.map((item) => (item._id === pendingId ? { ...item, body: trimmedText } : item))
      );
      deliver(pendingId);
    },
    [deliver]
  );

  const enqueue = useCallback(
    (payload) => {
      const pendingId = createOutgoingId();
      payloadsRef.current[pendingId] = payload;
      const author = readCurrentUserActor();
      setItems((previousItems) => [buildOutgoingNotification({ pendingId, payload, author }), ...previousItems]);
      deliver(pendingId);
    },
    [deliver]
  );

  return {
    items,
    enqueue,
    retry: deliver,
    discard,
    isEditable,
    editPending,
    readDistributionText,
    editPendingDistribution,
  };
};