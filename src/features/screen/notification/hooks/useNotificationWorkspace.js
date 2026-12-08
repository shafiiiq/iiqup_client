import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { refreshUnreadCount } from '@/features/core/messaging/notification/catchup/notification.catchup';
import { useActivityCounts } from '@/features/core/messaging/notification/count/activity.count.store';
import { useUnreadCount } from '@/features/core/messaging/notification/count/unread.count.store';
import { useAlert } from '@/shared/context/AlertContext';
import { useSearch } from '@/shared/context/SearchContext';
import { ALL_NOTIFICATION_CONVERSATION, NOTIFICATION_VIEW_MODES } from '../constants/notification.tabs';
import { markNotificationScopeRead } from '../services/notification.read.service';
import {
  buildConversationKey,
  buildSummaryRowConversation,
  resolveConversationTab,
} from '../utils/notification.conversation';
import { stageForwardDraft } from '../utils/notification.forward.draft';
import { useCategoryCreationFlow } from './useCategoryCreationFlow';
import { useNotificationMentions } from './useNotificationMentions';
import { useNotificationSummaries } from './useNotificationSummaries';

const JUMP_REQUEST_LIFETIME_MS = 6000;

export const useNotificationWorkspace = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const routeNotificationId = searchParams.get('notificationId');
  const unreadCount = useUnreadCount();
  const activityCounts = useActivityCounts();
  const { searchTerm } = useSearch();
  const { showAlert } = useAlert();
  const [viewMode, setViewMode] = useState(NOTIFICATION_VIEW_MODES.CATEGORY);
  const [conversation, setConversation] = useState(null);
  const [conversationRevision, setConversationRevision] = useState(0);
  const [jumpRequest, setJumpRequest] = useState(null);
  const [forwardTarget, setForwardTarget] = useState(null);
  const [forwardRow, setForwardRow] = useState(null);
  const [draftRevision, setDraftRevision] = useState(0);
  const summaries = useNotificationSummaries(viewMode);
  const mentions = useNotificationMentions();

  const openConversation = useCallback((nextConversation) => {
    setConversation(nextConversation);
    setDraftRevision((currentRevision) => currentRevision + 1);
  }, []);

  const categoryCreation = useCategoryCreationFlow({ onCreated: openConversation });

  useEffect(() => {
    if (!routeNotificationId) return;
    openConversation(ALL_NOTIFICATION_CONVERSATION);
    setJumpRequest({
      notificationId: routeNotificationId,
      replyId: null,
      tabId: 'all',
      requestKey: routeNotificationId,
    });
    setSearchParams({}, { replace: true });
  }, [routeNotificationId, openConversation, setSearchParams]);

  const { activeTarget } = mentions;
  useEffect(() => {
    if (!activeTarget) return;
    openConversation(ALL_NOTIFICATION_CONVERSATION);
    setJumpRequest({
      notificationId: activeTarget.notificationId,
      replyId: activeTarget.replyId,
      tabId: 'all',
      requestKey: `mention-${activeTarget.requestKey}`,
    });
  }, [activeTarget, openConversation]);

  useEffect(() => {
    if (!jumpRequest) return undefined;
    const timerId = setTimeout(() => setJumpRequest(null), JUMP_REQUEST_LIFETIME_MS);
    return () => clearTimeout(timerId);
  }, [jumpRequest?.requestKey]);

  const openRow = useCallback(
    (row) => {
      if (forwardTarget) {
        setForwardRow((currentRow) => (currentRow?.id === row.id ? null : row));
        return;
      }
      openConversation(buildSummaryRowConversation(row));
    },
    [forwardTarget, openConversation]
  );

  const beginForward = useCallback((target) => {
    setForwardTarget(target);
    setForwardRow(null);
  }, []);

  const cancelForward = useCallback(() => {
    setForwardTarget(null);
    setForwardRow(null);
  }, []);

  const confirmForward = useCallback(async () => {
    if (!forwardRow || !forwardTarget) return;
    const targetConversation = buildSummaryRowConversation(forwardRow);
    try {
      await stageForwardDraft(targetConversation, forwardTarget);
    } catch (error) {
      console.error('stageForwardDraft:', error);
      showAlert('Unable to forward right now', 'error', '--color-primary');
      return;
    }
    cancelForward();
    setConversationRevision((currentRevision) => currentRevision + 1);
    openConversation(targetConversation);
  }, [forwardRow, forwardTarget, cancelForward, openConversation, showAlert]);

  const markAllRead = useCallback(async () => {
    try {
      await markNotificationScopeRead({ tab: 'all' });
      await refreshUnreadCount();
      await summaries.reload();
    } catch (error) {
      console.error('markAllNotificationsRead:', error);
    }
  }, [summaries.reload]);

  const selectedKey = conversation ? buildConversationKey(resolveConversationTab(conversation)) : null;

  return {
    viewMode,
    setViewMode,
    searchTerm,
    summaries,
    mentions,
    mentionCount: activityCounts.mentions,
    canMarkAllRead: unreadCount + activityCounts.replies > 0,
    conversation,
    conversationKey: selectedKey ? `${selectedKey}:${conversationRevision}` : null,
    selectedKey,
    jumpRequest,
    draftRevision,
    forwardTarget,
    forwardRow,
    categoryCreation,
    openConversation,
    openRow,
    beginForward,
    cancelForward,
    confirmForward,
    markAllRead,
  };
};