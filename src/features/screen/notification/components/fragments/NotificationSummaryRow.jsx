import { useMemo } from 'react';
import { NOTIFICATION_VIEW_MODES } from '../../constants/notification.tabs';
import { buildDraftLabel } from '../../utils/notification.draft.label';
import NotificationAvatar from './NotificationAvatar';
import NotificationCategoryAvatar from './NotificationCategoryAvatar';
import NotificationSummaryMeta from './NotificationSummaryMeta';

const NotificationSummaryRow = ({
  row,
  mode,
  isSelected,
  isForwardMode,
  isForwardSelected,
  draftRevision,
  onOpen,
  onOpenReceipts,
}) => {
  const { event } = row;
  const draftLabel = useMemo(() => buildDraftLabel(row), [row, draftRevision]);
  const eventPrefix = mode === NOTIFICATION_VIEW_MODES.CATEGORY && event ? `${event.actor?.name ?? 'System'}: ` : '';

  return (
    <div
      role="button"
      tabIndex={0}
      className={`features screen notification summary-row ${isSelected ? 'selected' : ''}`.trim()}
      onClick={() => onOpen(row)}
      onKeyDown={(keyboardEvent) => {
        if (keyboardEvent.key === 'Enter') onOpen(row);
      }}
    >
      {row.person ? (
        <NotificationAvatar profilePicPath={row.person.profilePicPath} />
      ) : (
        <NotificationCategoryAvatar avatarPath={row.avatarPath} iconName={row.iconName} size={52} />
      )}
      <div className="features screen notification summary-row-body">
        <span className="features screen notification summary-row-title">{row.title}</span>
        <p className="features screen notification summary-row-text">
          {draftLabel && <span className="features screen notification draft-text">{`${draftLabel} `}</span>}
          {event ? `${eventPrefix}${event.text}` : 'No activity yet'}
        </p>
      </div>
      {isForwardMode ? (
        <span
          className={`features screen notification select-circle ${isForwardSelected ? 'selected' : ''}`.trim()}
        />
      ) : (
        <NotificationSummaryMeta row={row} onOpenReceipts={onOpenReceipts} />
      )}
    </div>
  );
};

export default NotificationSummaryRow;