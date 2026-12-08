import { useUnreadCount } from '@/features/core/messaging/notification/count/unread.count.store';
import { useNotificationConversation } from '../../hooks/useNotificationConversation';
import { resolveCategoryIcon } from '../../utils/notification.category.icon';
import { buildComposerQuickActions } from '../../utils/notification.composer.quick.actions';
import { formatPendingSummary } from '../../utils/notification.pending.format';
import NotificationAlertsHeader from './NotificationAlertsHeader';
import NotificationCard from './NotificationCard';
import NotificationCategoryDetails from './NotificationCategoryDetails';
import NotificationCategorySetupSheet from './NotificationCategorySetupSheet';
import NotificationComposerPanel from './NotificationComposerPanel';
import NotificationConversationList from './NotificationConversationList';
import NotificationDateChip from './NotificationDateChip';
import NotificationEditPanel from './NotificationEditPanel';
import NotificationFeatureLinkViewer from './NotificationFeatureLinkViewer';
import NotificationLikeSheet from './NotificationLikeSheet';
import NotificationReceiptSheet from './NotificationReceiptSheet';
import NotificationScrollToLatestButton from './NotificationScrollToLatestButton';
import NotificationTextActionMenu from './NotificationTextActionMenu';
import NotificationThreadSheet from './NotificationThreadSheet';
import NotificationUndoBar from './NotificationUndoBar';
import NotificationUnreadPill from './NotificationUnreadPill';

const NotificationConversationPane = ({ workspace }) => {
  const conversation = useNotificationConversation({
    conversation: workspace.conversation,
    jumpRequest: workspace.jumpRequest,
    mentions: workspace.mentions,
    onOpenConversation: workspace.openConversation,
    onBeginForward: workspace.beginForward,
    onRequestCategoryCreation: workspace.categoryCreation.open,
  });
  const globalUnreadCount = useUnreadCount();
  const { composer, replies, selectedTab, summaries, categoryMembers, unreadSummary, unreadAbove } = conversation;
  const openThreadId = replies.openThreadId;
  const threadItem = conversation.visibleItems.find((item) => item._id === openThreadId) ?? null;
  const threadView = openThreadId ? replies.buildThreadView(openThreadId) : null;
  const participantCount =
    conversation.activeCategoryKey && categoryMembers.isLoaded ? categoryMembers.members.length : null;
  const isQuickActionVisible = buildComposerQuickActions(composer).length > 0 || replies.isQuickActionVisible;
  const aboveText = formatPendingSummary(unreadAbove.unreadAboveCounts.alertCount, unreadAbove.unreadAboveCounts.replyCount);
  const belowText = isQuickActionVisible
    ? ''
    : formatPendingSummary(unreadAbove.unreadBelowCounts.alertCount, unreadAbove.unreadBelowCounts.replyCount);
  const closeThread = () => replies.toggleThread(openThreadId);

  const mainCard = threadItem ? (
    <NotificationCard
      item={threadItem}
      isHighlighted={false}
      isThreadSheet
      showCategory={selectedTab.tab !== 'category'}
      onActionPress={(action) => {
        closeThread();
        conversation.handleActionPress(action);
      }}
      onToggleLike={conversation.reactions.toggleNotificationLike}
      onToggleThread={() => undefined}
      onViewed={() => undefined}
      onPressCategory={(target) => {
        closeThread();
        conversation.openItemCategory(target);
      }}
      onPressFeatureLink={conversation.setFeatureLink}
      onRetryOutgoing={(target) => conversation.outgoing.retry(target._id)}
      onDiscardOutgoing={(target) => conversation.outgoing.discard(target._id)}
      onOpenMenu={conversation.openNotificationMenu}
      onOpenReceipts={conversation.setReceiptTarget}
      onOpenLikes={conversation.setLikeTarget}
    />
  ) : null;

  return (
    <section className="features screen notification conversation-pane">
      <NotificationAlertsHeader
        title={selectedTab.label}
        unreadCount={unreadSummary?.pendingCount ?? globalUnreadCount}
        unreadReplyCount={unreadSummary?.pendingReplyCount ?? 0}
        isUnreadLoading={!summaries.isLoaded}
        participantCount={participantCount}
        avatarPath={conversation.headerAvatarPath}
        iconName={selectedTab.personCode ? 'IconlyFace' : resolveCategoryIcon(selectedTab.id)}
        onPressDetails={conversation.activeCategoryKey ? conversation.openActiveCategoryDetails : undefined}
      />

      <div className="features screen notification conversation-body">
        <NotificationConversationList conversation={conversation} />
        <NotificationDateChip label={conversation.dateChip.label} isVisible={conversation.dateChip.isVisible} />
        <NotificationUnreadPill summaryText={aboveText} direction="top" onPress={unreadAbove.scrollToNextUnreadAbove} />
        <NotificationUnreadPill summaryText={belowText} direction="bottom" onPress={unreadAbove.scrollToNextUnreadBelow} />
        <NotificationScrollToLatestButton
          isVisible={conversation.scrollToLatestButton.isVisible}
          onPress={conversation.scrollToLatestButton.scrollToLatest}
        />
      </div>

      {!conversation.isSearchActive && (
        <NotificationComposerPanel composer={composer} categoryPicker={conversation.categoryPicker} />
      )}

      <NotificationThreadSheet item={threadItem} view={threadView} mainCard={mainCard} onClose={closeThread} />

      <NotificationFeatureLinkViewer link={conversation.featureLink} onClose={() => conversation.setFeatureLink(null)} />
      <NotificationReceiptSheet target={conversation.receiptTarget} onClose={() => conversation.setReceiptTarget(null)} />
      <NotificationLikeSheet target={conversation.likeTarget} onClose={() => conversation.setLikeTarget(null)} />
      <NotificationTextActionMenu
        target={conversation.textActionTarget}
        onClose={() => conversation.setTextActionTarget(null)}
      />

      {conversation.editTarget && (
        <NotificationEditPanel
          key={conversation.editTarget.kind === 'reply' ? conversation.editTarget.reply._id : conversation.editTarget.item._id}
          target={conversation.editTarget}
          onSubmit={conversation.submitEdit}
          onClose={() => conversation.setEditTarget(null)}
        />
      )}

      {conversation.detailsTarget && (
        <NotificationCategoryDetails
          key={conversation.detailsTarget.key}
          target={conversation.detailsTarget}
          currentUserCode={conversation.currentUserCode}
          onClose={() => conversation.setDetailsTarget(null)}
          onAvatarChanged={summaries.reload}
        />
      )}

      <NotificationCategorySetupSheet
        isVisible={conversation.categorySetup.isOpen}
        title="Category details"
        submitLabel="Done"
        showsNameField={false}
        isSubmitting={conversation.categorySetup.isSubmitting}
        onSubmit={conversation.categorySetup.submit}
        onClose={conversation.categorySetup.close}
      />

      <NotificationUndoBar entry={conversation.undo.entry} onUndo={conversation.undo.undo} />
    </section>
  );
};

export default NotificationConversationPane;