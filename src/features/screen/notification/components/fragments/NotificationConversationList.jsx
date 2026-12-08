import { formatNotificationDateLabel } from '../../utils/notification.date.label';
import NotificationCard from './NotificationCard';
import NotificationEmptyState from './NotificationEmptyState';
import NotificationListFooter from './NotificationListFooter';
import NotificationSectionLabel from './NotificationSectionLabel';
import NotificationUnreadDivider from './NotificationUnreadDivider';

const NotificationConversationList = ({ conversation }) => {
  const { rows, feed, replies, reactions, readTracking, outgoing, selectedTab } = conversation;

  const renderRow = (row) => {
    if (row.rowKind === 'label') {
      return (
        <div key={row.id} data-date-label={row.label}>
          <NotificationSectionLabel label={row.label} />
        </div>
      );
    }
    if (row.rowKind === 'unreadDivider') return <NotificationUnreadDivider key={row.id} count={row.count} />;
    return (
      <div key={row.id} data-date-label={formatNotificationDateLabel(row.item.lastActivityAt)}>
        <NotificationCard
          item={row.item}
          isHighlighted={conversation.highlightedNotificationId === row.item._id}
          showCategory={selectedTab.tab !== 'category'}
          onActionPress={conversation.handleActionPress}
          onToggleLike={reactions.toggleNotificationLike}
          onToggleThread={replies.toggleThread}
          onViewed={readTracking.queueRead}
          onPressCategory={conversation.openItemCategory}
          onPressFeatureLink={conversation.setFeatureLink}
          onRetryOutgoing={(target) => outgoing.retry(target._id)}
          onDiscardOutgoing={(target) => outgoing.discard(target._id)}
          onEditOutgoing={outgoing.isEditable(row.item._id) ? conversation.startEditOutgoing : undefined}
          onOpenMenu={conversation.openNotificationMenu}
          onOpenReceipts={conversation.setReceiptTarget}
          onOpenLikes={conversation.setLikeTarget}
        />
      </div>
    );
  };

  return (
    <div
      ref={conversation.containerRef}
      className="features screen notification conversation-scroll"
      onScroll={conversation.handleScroll}
    >
      {rows.length === 0 ? <NotificationEmptyState isLoading={conversation.isListLoading} /> : rows.map(renderRow)}
      <NotificationListFooter
        sentinelRef={conversation.sentinelRef}
        isLoadingMore={feed.isLoadingMore}
        hasMoreItems={!conversation.isSearchActive && feed.hasMore}
        hasRows={rows.length > 0}
        onLoadMore={feed.loadMore}
      />
    </div>
  );
};

export default NotificationConversationList;