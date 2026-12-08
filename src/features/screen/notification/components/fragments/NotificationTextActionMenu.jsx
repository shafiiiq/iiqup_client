import { useEffect } from 'react';
import { useNotificationTextActionItems } from '../../hooks/useNotificationTextActionItems';

const MENU_WIDTH = 220;
const MENU_ITEM_HEIGHT = 48;
const MENU_EDGE_GAP = 16;

const NotificationTextActionMenu = ({ target, onClose }) => {
  const items = useNotificationTextActionItems(target);

  useEffect(() => {
    if (!target) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [target, onClose]);

  if (!target) return null;

  const left = Math.max(MENU_EDGE_GAP, Math.min(target.position.x, window.innerWidth - MENU_WIDTH - MENU_EDGE_GAP));
  const top = Math.max(
    MENU_EDGE_GAP,
    Math.min(target.position.y, window.innerHeight - items.length * MENU_ITEM_HEIGHT - MENU_EDGE_GAP)
  );

  return (
    <div
      className="features screen notification text-action-overlay"
      onClick={onClose}
      onContextMenu={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div
        className="features screen notification text-action-menu"
        style={{ left, top, width: MENU_WIDTH }}
        onClick={(event) => event.stopPropagation()}
      >
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            className="features screen notification text-action-item"
            onClick={() => {
              onClose();
              item.onPress();
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default NotificationTextActionMenu;