import { renderComponentIcon } from '@/shared/components/icons/icon.render';
import { formatPendingSummary } from '../../utils/notification.pending.format';
import { formatNotificationTime } from '../../utils/notification.time.format';
import NotificationReceiptIndicator from './NotificationReceiptIndicator';

const NotificationSummaryMeta = ({ row, onOpenReceipts }) => {
  const { event } = row;
  const pendingText = formatPendingSummary(row.pendingCount, row.pendingReplyCount);

  return (
    <div className="features screen notification summary-meta">
      {pendingText && <span className="features screen notification summary-pending">{pendingText}</span>}
      {event && (
        <span className="features screen notification time">
          {renderComponentIcon('IconlyClock', 12, 'currentColor')}
          {formatNotificationTime(event.at)}
        </span>
      )}
      {event?.receipts && (
        <NotificationReceiptIndicator
          receipts={event.receipts}
          onPress={() =>
            onOpenReceipts(
              event.replyId
                ? { kind: 'reply', id: event.replyId }
                : { kind: 'notification', id: event.notificationId }
            )
          }
        />
      )}
    </div>
  );
};

export default NotificationSummaryMeta;