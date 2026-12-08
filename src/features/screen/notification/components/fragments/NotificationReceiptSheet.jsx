import { renderComponentIcon } from '@/shared/components/icons/icon.render';
import Loader from '@/shared/components/widgets/loader/spinner/Spinner';
import { useNotificationReceiptDetails } from '../../hooks/useNotificationReceiptDetails';
import NotificationReceiptSection from './NotificationReceiptSection';

const NotificationReceiptSheet = ({ target, onClose }) => {
  const receipts = useNotificationReceiptDetails(target);

  if (!target) return null;

  return (
    <div className="features screen notification overlay">
      <div className="features screen notification overlay-backdrop" onClick={onClose} />
      <div className="features screen notification overlay-panel large">
        <div className="features screen notification overlay-header">
          <div>
            <h3 className="features screen notification overlay-title">Delivery details</h3>
            {receipts.details && (
              <p className="features screen notification overlay-subtitle">
                {`${receipts.details.recipientCount} recipients`}
              </p>
            )}
          </div>
          <button type="button" className="features screen notification icon-button" onClick={onClose}>
            {renderComponentIcon('IconlyClose', 20, 'currentColor')}
          </button>
        </div>
        {receipts.isLoading && (
          <div className="features screen notification loading">
            <Loader />
          </div>
        )}
        {receipts.hasFailed && (
          <span className="features screen notification overlay-empty">Unable to load details</span>
        )}
        {receipts.details && (
          <>
            <NotificationReceiptSection title="Delivered users" users={receipts.details.delivered} />
            <NotificationReceiptSection title="Read" users={receipts.details.read} />
          </>
        )}
      </div>
    </div>
  );
};

export default NotificationReceiptSheet;