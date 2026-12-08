import { NOTIFICATION_DRAFT_LABELS } from '../constants/notification.draft';
import { buildSummaryRowKey } from './notification.conversation';
import { resolveNotificationDraftKinds } from './notification.draft.kind';

export const buildDraftLabel = (row) => {
  const kinds = resolveNotificationDraftKinds(buildSummaryRowKey(row));
  if (kinds.length === 0) return '';
  return `${kinds.map((kind) => NOTIFICATION_DRAFT_LABELS[kind]).join(' & ')}:`;
};