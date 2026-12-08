import { renderComponentIcon } from '@/shared/components/icons/icon.render';

const NotificationMarkAllReadButton = ({ isVisible, onPress }) => {
  if (!isVisible) return null;

  return (
    <div className="features screen notification mark-all-read-wrap">
      <button type="button" className="features screen notification mark-all-read-button" onClick={onPress}>
        {renderComponentIcon('IconlyDoubleTick', 16, 'currentColor')}
        Mark all as read
      </button>
    </div>
  );
};

export default NotificationMarkAllReadButton;