import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearch } from '@/shared/context/SearchContext';
import { NOTIFICATION_VIEW_MODES } from '../constants/notification.tabs';
import { buildConversationKey, resolveConversationTab } from '../utils/notification.conversation';
import { readCurrentUserActor } from '../utils/notification.current.actor';
import { filterOutgoingForTab } from '../utils/notification.outgoing.utils';
import { resolveNotificationShareText } from '../utils/notification.text.action.content';
import { useCategoryMembers } from './useCategoryMembers';
import { useCategoryPickerActions } from './useCategoryPickerActions';
import { useCategorySetupFlow } from './useCategorySetupFlow';
import { useInfiniteScrollSentinel } from './useInfiniteScrollSentinel';
import { useNotificationComposer } from './useNotificationComposer';
import { useNotificationDateChip } from './useNotificationDateChip';
import { useNotificationFeed } from './useNotificationFeed';
import { useNotificationHighlight } from './useNotificationHighlight';
import { useNotificationManagement } from './useNotificationManagement';
import { useNotificationNavigation } from './useNotificationNavigation';
import { useNotificationReactions } from './useNotificationReactions';
import { useNotificationReadTracking } from './useNotificationReadTracking';
import { useNotificationReplies } from './useNotificationReplies';
import { useNotificationScrollToLatest } from './useNotificationScrollToLatest';
import { useNotificationScrollToLatestButton } from './useNotificationScrollToLatestButton';
import { useNotificationSearch } from './useNotificationSearch';
import { useNotificationSections } from './useNotificationSections';
import { useNotificationSummaries } from './useNotificationSummaries';
import { useNotificationUndo } from './useNotificationUndo';
import { useNotificationUnreadAbove } from './useNotificationUnreadAbove';
import { useNotificationUnreadAnchor } from './useNotificationUnreadAnchor';
import { useOutgoingNotifications } from './useOutgoingNotifications';

export const useNotificationConversation = ({
  conversation,
  jumpRequest,
  mentions,
  onOpenConversation,
  onBeginForward,
  onRequestCategoryCreation,
}) => {
  const { searchTerm } = useSearch();
  const selectedTab = useMemo(() => resolveConversationTab(conversation), [conversation]);
  const draftKey = useMemo(() => buildConversationKey(selectedTab), [selectedTab]);
  const activeCategoryKey = selectedTab.tab === 'category' ? selectedTab.categoryKey ?? null : null;
  const summaries = useNotificationSummaries(
    selectedTab.personCode ? NOTIFICATION_VIEW_MODES.PERSON : NOTIFICATION_VIEW_MODES.CATEGORY
  );
  const categoryMembers = useCategoryMembers(activeCategoryKey);
  const currentUserCode = useMemo(() => readCurrentUserActor()?.uniqueCode ?? null, []);
  const containerRef = useRef(null);
  const [featureLink, setFeatureLink] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [receiptTarget, setReceiptTarget] = useState(null);
  const [likeTarget, setLikeTarget] = useState(null);
  const [textActionTarget, setTextActionTarget] = useState(null);
  const [detailsTarget, setDetailsTarget] = useState(null);

  const feed = useNotificationFeed({ selectedTab });
  const outgoing = useOutgoingNotifications({ onDelivered: feed.refresh });
  const undo = useNotificationUndo();
  const management = useNotificationManagement({
    removeItem: feed.removeItem,
    restoreItem: feed.restoreItem,
    updateItem: feed.updateItem,
    offerUndo: undo.offer,
  });
  const composer = useNotificationComposer({
    onQueueMessage: outgoing.enqueue,
    defaultCategoryLabel: activeCategoryKey ? selectedTab.label : null,
    defaultCategoryKey: activeCategoryKey,
    draftKey,
  });
  const categoryPicker = useCategoryPickerActions({
    composer,
    draftKey,
    onOpenConversation,
    onRequestCategoryCreation,
  });
  const search = useNotificationSearch(searchTerm);
  const isSearchActive = searchTerm.trim().length > 0;
  const { handleActionPress } = useNotificationNavigation();

  const outgoingItems = useMemo(() => filterOutgoingForTab(outgoing.items, selectedTab), [outgoing.items, selectedTab]);
  const visibleItems = useMemo(
    () =>
      isSearchActive
        ? search.results.filter((item) => !selectedTab.personCode || item.actor?.uniqueCode === selectedTab.personCode)
        : [...outgoingItems, ...feed.items],
    [isSearchActive, search.results, selectedTab.personCode, outgoingItems, feed.items]
  );
  const unreadAnchor = useNotificationUnreadAnchor({
    items: feed.items,
    tabId: selectedTab.id,
    isLoading: feed.isInitialLoading,
    isEnabled: !isSearchActive,
  });
  const rows = useNotificationSections(visibleItems, isSearchActive ? null : unreadAnchor);
  const isListLoading = feed.isInitialLoading || (isSearchActive && search.isSearching);

  useNotificationScrollToLatest({ containerRef, trigger: outgoingItems.length });

  const unreadAbove = useNotificationUnreadAbove({
    rows,
    containerRef,
    tabId: selectedTab.id,
    isLoading: feed.isInitialLoading,
    skipInitialScroll: isSearchActive || Boolean(jumpRequest),
  });
  const readTracking = useNotificationReadTracking({ updateItem: feed.updateItem, onReadFlushed: mentions.refresh });
  const reactions = useNotificationReactions({ updateItem: feed.updateItem });
  const { updateItem } = feed;
  const { refresh: refreshMentions } = mentions;

  const handleReplyCreated = useCallback(
    (notificationId) =>
      updateItem(notificationId, (item) => ({
        ...item,
        replyCount: item.replyCount + 1,
        lastActivityAt: new Date().toISOString(),
      })),
    [updateItem]
  );

  const handleRepliesViewed = useCallback(
    (notificationId, summary) => {
      updateItem(notificationId, { replyCount: summary.total, unseenReplyCount: summary.unseen });
      refreshMentions();
    },
    [updateItem, refreshMentions]
  );

  const replies = useNotificationReplies({
    onReplyCreated: handleReplyCreated,
    onRepliesViewed: handleRepliesViewed,
    onOpenFeatureLink: setFeatureLink,
    onOfferUndo: undo.offer,
    onOpenReceipts: setReceiptTarget,
    onOpenLikes: setLikeTarget,
    onRequestEdit: setEditTarget,
    onOpenTextActions: setTextActionTarget,
    onBeginForward,
    currentUserCode,
    draftKey,
    categoryKey: activeCategoryKey,
  });
  const { openThreadAtReply, openRestoredThread, editReply } = replies;
  const { editOwnNotification } = management;

  useEffect(() => {
    if (jumpRequest?.replyId) openThreadAtReply(jumpRequest.notificationId, jumpRequest.replyId);
  }, [jumpRequest?.requestKey]);

  useEffect(() => {
    if (!jumpRequest) openRestoredThread();
  }, []);

  const navigationTarget = useMemo(
    () =>
      jumpRequest
        ? {
            notificationId: jumpRequest.notificationId,
            requestKey: jumpRequest.requestKey,
            highlightCard: !jumpRequest.replyId,
          }
        : null,
    [jumpRequest]
  );

  const { highlightedNotificationId } = useNotificationHighlight({
    rows,
    hasMore: feed.hasMore,
    loadMore: feed.loadMore,
    navigationTarget,
  });

  const sentinelRef = useInfiniteScrollSentinel({
    onReachEnd: feed.loadMore,
    isEnabled: !isSearchActive && feed.hasMore,
    watchKey: feed.items.length,
    rootRef: containerRef,
  });

  const dateChip = useNotificationDateChip({ containerRef });
  const scrollToLatestButton = useNotificationScrollToLatestButton({ containerRef });

  const handleScroll = useCallback(() => {
    dateChip.onScroll();
    scrollToLatestButton.onScroll();
  }, [dateChip.onScroll, scrollToLatestButton.onScroll]);

  const unreadSummary = selectedTab.personCode
    ? summaries.people.find((summary) => summary.person.uniqueCode === selectedTab.personCode)
    : summaries.categories.find((summary) => summary.tab.id === selectedTab.id);
  const headerAvatarPath = unreadSummary?.tab?.avatarPath ?? selectedTab.avatarPath ?? '';

  const reloadSetup = useCallback(
    async () => {
      await Promise.all([categoryMembers.reload(), summaries.reload()]);
    },
    [categoryMembers.reload, summaries.reload]
  );

  const categorySetup = useCategorySetupFlow({
    categoryKey: conversation.isSetupPending ? activeCategoryKey : null,
    onCompleted: reloadSetup,
  });

  const openNotificationMenu = useCallback(
    (item, event) => {
      event.preventDefault();
      const isManageable =
        Boolean(currentUserCode) && item.actor?.uniqueCode === currentUserCode && !item.source && !item.outgoing;
      const menuText = resolveNotificationShareText(item);
      setTextActionTarget({
        text: menuText,
        attachments: item.sourceAttachments,
        position: { x: event.clientX, y: event.clientY },
        onForward: () => onBeginForward({ text: menuText, attachments: item.sourceAttachments }),
        onEdit: isManageable ? () => setEditTarget({ kind: 'notification', item }) : undefined,
        onDelete: isManageable ? () => management.deleteOwnNotification(item) : undefined,
      });
    },
    [currentUserCode, onBeginForward, management.deleteOwnNotification]
  );

  const startEditOutgoing = useCallback(
    (item) =>
      setEditTarget({
        kind: 'notification',
        item,
        initialText: outgoing.readDistributionText(item._id) ?? item.body,
      }),
    [outgoing.readDistributionText]
  );

  const submitEdit = useCallback(
    async ({ target, text, mentionCodes, removedAttachmentPaths }) => {
      if (target.kind === 'reply') {
        await editReply(target.notificationId, target.reply, text, mentionCodes, removedAttachmentPaths);
        return;
      }
      if (target.item.outgoing) {
        if (outgoing.readDistributionText(target.item._id) !== null) {
          outgoing.editPendingDistribution(target.item._id, text);
        } else {
          outgoing.editPending(target.item._id, text, mentionCodes);
        }
        return;
      }
      await editOwnNotification(target.item, text, mentionCodes, removedAttachmentPaths);
    },
    [editReply, editOwnNotification, outgoing]
  );

  const openItemCategory = useCallback((item) => {
    if (item.categoryKey) {
      setDetailsTarget({
        key: item.categoryKey,
        title: item.categoryLabel ?? item.categoryKey,
        avatarPath: '',
      });
    }
  }, []);

  const openActiveCategoryDetails = useCallback(() => {
    if (activeCategoryKey) {
      setDetailsTarget({ key: activeCategoryKey, title: selectedTab.label, avatarPath: headerAvatarPath });
    }
  }, [activeCategoryKey, selectedTab.label, headerAvatarPath]);

  return {
    selectedTab,
    draftKey,
    containerRef,
    activeCategoryKey,
    categoryMembers,
    summaries,
    currentUserCode,
    feed,
    outgoing,
    undo,
    management,
    composer,
    categoryPicker,
    search,
    isSearchActive,
    isListLoading,
    rows,
    visibleItems,
    unreadAbove,
    readTracking,
    reactions,
    replies,
    highlightedNotificationId,
    sentinelRef,
    dateChip,
    scrollToLatestButton,
    handleScroll,
    handleActionPress,
    headerAvatarPath,
    unreadSummary,
    categorySetup,
    featureLink,
    setFeatureLink,
    editTarget,
    setEditTarget,
    receiptTarget,
    setReceiptTarget,
    likeTarget,
    setLikeTarget,
    textActionTarget,
    setTextActionTarget,
    detailsTarget,
    setDetailsTarget,
    openNotificationMenu,
    startEditOutgoing,
    submitEdit,
    openItemCategory,
    openActiveCategoryDetails,
    mentions,
  };
};