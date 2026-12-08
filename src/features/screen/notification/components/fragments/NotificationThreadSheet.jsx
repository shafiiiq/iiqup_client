import { renderComponentIcon } from '@/shared/components/icons/icon.render';
import NotificationReplyThread from './NotificationReplyThread';

const NotificationThreadSheet = ({ item, view, mainCard, onClose }) => {
  if (!item || !view) return null;

  return (
    <div className="features screen notification overlay">
      <div className="features screen notification overlay-backdrop" onClick={onClose} />
      <div className="features screen notification overlay-panel large">
        <div className="features screen notification overlay-header">
          <h3 className="features screen notification overlay-title">Replies</h3>
          <button type="button" className="features screen notification icon-button" onClick={onClose}>
            {renderComponentIcon('IconlyClose', 20, 'currentColor')}
          </button>
        </div>
        {mainCard}
        <NotificationReplyThread view={view} />
      </div>
    </div>
  );
};

export default NotificationThreadSheet;