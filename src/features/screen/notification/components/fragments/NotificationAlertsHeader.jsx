import { useLoadingDots } from '../../hooks/useLoadingDots';
import { formatParticipantCount, formatPendingSummary } from '../../utils/notification.pending.format';
import NotificationCategoryAvatar from './NotificationCategoryAvatar';

const HEADER_AVATAR_SIZE = 44;

const NotificationAlertsHeader = ({
  title,
  unreadCount,
  unreadReplyCount,
  isUnreadLoading,
  participantCount,
  avatarPath,
  iconName,
  onPressDetails,
}) => {
  const loadingDots = useLoadingDots(isUnreadLoading);
  const pendingText = formatPendingSummary(unreadCount, unreadReplyCount);
  const participantSeparator = isUnreadLoading || pendingText.length > 0 ? ', ' : '';

  return (
    <div className="features screen notification conversation-header">
      <button
        type="button"
        className="features screen notification conversation-profile"
        disabled={!onPressDetails}
        onClick={onPressDetails}
      >
        <NotificationCategoryAvatar avatarPath={avatarPath} iconName={iconName} size={HEADER_AVATAR_SIZE} />
        <span className="features screen notification conversation-profile-text">
          <strong className="features screen notification conversation-name">{title}</strong>
          <span className="features screen notification conversation-status">
            <span className={!isUnreadLoading && pendingText ? 'features screen notification status-active' : undefined}>
              {isUnreadLoading ? `alerts${loadingDots}` : pendingText}
            </span>
            {participantCount === null ? '' : `${participantSeparator}${formatParticipantCount(participantCount)}`}
          </span>
        </span>
      </button>
    </div>
  );
};

export default NotificationAlertsHeader;