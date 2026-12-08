import { formatNotificationCount } from '@/features/core/messaging/notification/count/notification.count.format';
import { renderComponentIcon } from '@/shared/components/icons/icon.render';
import { NOTIFICATION_VIEW_MODE_OPTIONS } from '../../constants/notification.tabs';
import NotificationSegmentedToggle from './NotificationSegmentedToggle';

const NotificationListHeader = ({ mentionCount, viewMode, onSelectViewMode, onPressMentions, onPressAddCategory }) => (
  <div className="features screen notification list-header">
    <div className="features screen notification list-header-row">
      <h2 className="features screen notification list-title">Alerts</h2>
      <div className="features screen notification list-header-actions">
        {mentionCount > 0 && (
          <button type="button" className="features screen notification mention-button" onClick={onPressMentions}>
            {renderComponentIcon('IconlyMention', 18, 'currentColor')}
            {formatNotificationCount(mentionCount)}
          </button>
        )}
        <button
          type="button"
          className="features screen notification icon-button"
          aria-label="Add category"
          onClick={onPressAddCategory}
        >
          {renderComponentIcon('IconlyPlus', 22, 'currentColor')}
        </button>
      </div>
    </div>
    <NotificationSegmentedToggle options={NOTIFICATION_VIEW_MODE_OPTIONS} value={viewMode} onSelect={onSelectViewMode} />
  </div>
);

export default NotificationListHeader;