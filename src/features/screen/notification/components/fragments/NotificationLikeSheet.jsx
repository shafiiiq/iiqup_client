import { renderComponentIcon } from '@/shared/components/icons/icon.render';
import Loader from '@/shared/components/widgets/loader/spinner/Spinner';
import { useNotificationLikeDetails } from '../../hooks/useNotificationLikeDetails';
import NotificationReceiptSection from './NotificationReceiptSection';

const NotificationLikeSheet = ({ target, onClose }) => {
  const likes = useNotificationLikeDetails(target);

  if (!target) return null;

  return (
    <div className="features screen notification overlay">
      <div className="features screen notification overlay-backdrop" onClick={onClose} />
      <div className="features screen notification overlay-panel large">
        <div className="features screen notification overlay-header">
          <h3 className="features screen notification overlay-title">Likes</h3>
          <button type="button" className="features screen notification icon-button" onClick={onClose}>
            {renderComponentIcon('IconlyClose', 20, 'currentColor')}
          </button>
        </div>
        {likes.isLoading && (
          <div className="features screen notification loading">
            <Loader />
          </div>
        )}
        {likes.hasFailed && <span className="features screen notification overlay-empty">Unable to load likes</span>}
        {!likes.isLoading && !likes.hasFailed && <NotificationReceiptSection title="Liked by" users={likes.users} />}
      </div>
    </div>
  );
};

export default NotificationLikeSheet;