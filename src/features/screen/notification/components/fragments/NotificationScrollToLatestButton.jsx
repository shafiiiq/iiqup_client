import { renderComponentIcon } from '@/shared/components/icons/icon.render';

const NotificationScrollToLatestButton = ({ isVisible, onPress }) => {
  if (!isVisible) return null;

  return (
    <button
      type="button"
      className="features screen notification icon-button scroll-latest-button"
      aria-label="Scroll to latest"
      onClick={onPress}
    >
      {renderComponentIcon('IconlyArrowDown', 22, 'currentColor')}
    </button>
  );
};

export default NotificationScrollToLatestButton;