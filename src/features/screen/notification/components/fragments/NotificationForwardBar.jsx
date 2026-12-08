import { renderComponentIcon } from '@/shared/components/icons/icon.render';

const NotificationForwardBar = ({ isSelectionMade, onCancel, onForward }) => (
  <div className="features screen notification forward-bar">
    <button type="button" className="features screen notification forward-bar-button" onClick={onCancel}>
      Cancel
    </button>
    <button
      type="button"
      className="features screen notification forward-bar-button primary"
      disabled={!isSelectionMade}
      onClick={onForward}
    >
      Forward
      {renderComponentIcon('IconlyArrowRight', 18, 'currentColor')}
    </button>
  </div>
);

export default NotificationForwardBar;