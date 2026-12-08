import { renderComponentIcon } from '@/shared/components/icons/icon.render';
import NotificationReceiptAvatar from './NotificationReceiptAvatar';

const NotificationReceiptIndicator = ({ receipts, onPress }) => {
  if (receipts.recipientCount === 0) return null;

  const remainingCount = Math.max(0, receipts.deliveredCount - receipts.previewUsers.length);

  return (
    <button type="button" className="features screen notification receipt-row" onClick={onPress}>
      <span className="features screen notification receipt-avatar-stack">
        {receipts.previewUsers.map((user, index) => (
          <span
            key={user.uniqueCode}
            className={`features screen notification receipt-avatar-slot ${index > 0 ? 'overlap' : ''}`.trim()}
          >
            <NotificationReceiptAvatar profilePicPath={user.profilePicPath} />
          </span>
        ))}
      </span>
      {remainingCount > 0 && <span className="features screen notification time">+{remainingCount} more</span>}
      <span className={`features screen notification receipt-tick ${receipts.isEveryoneRead ? 'read' : ''}`.trim()}>
        {renderComponentIcon(receipts.isEveryoneRead ? 'IconlyDoubleTick' : 'IconlySingleTick', 16, 'currentColor')}
      </span>
    </button>
  );
};

export default NotificationReceiptIndicator;