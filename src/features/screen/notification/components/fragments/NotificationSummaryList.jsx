import { useMemo } from 'react';
import { buildSummaryKey } from '../../utils/notification.summary.rows';
import { buildSummaryRows } from '../../utils/notification.summary.rows';
import { filterSummaryRows } from '../../utils/notification.summary.filter';
import NotificationEmptyState from './NotificationEmptyState';
import NotificationSummaryRow from './NotificationSummaryRow';

const NotificationSummaryList = ({
  mode,
  categories,
  people,
  isLoading,
  searchTerm,
  selectedKey,
  draftRevision,
  forwardRow,
  isForwardMode,
  onOpenRow,
  onOpenReceipts,
}) => {
  const rows = useMemo(() => buildSummaryRows(mode, categories, people), [mode, categories, people]);
  const visibleRows = useMemo(() => filterSummaryRows(rows, searchTerm), [rows, searchTerm]);

  if (visibleRows.length === 0) {
    if (isLoading) return <NotificationEmptyState isLoading />;
    return (
      <span className="features screen notification overlay-empty">
        {searchTerm.trim() ? 'No matches found' : 'Nothing here yet'}
      </span>
    );
  }

  return (
    <div className="features screen notification summary-list">
      {visibleRows.map((row) => (
        <NotificationSummaryRow
          key={row.id}
          row={row}
          mode={mode}
          isSelected={buildSummaryKey(row) === selectedKey}
          isForwardMode={isForwardMode}
          isForwardSelected={forwardRow?.id === row.id}
          draftRevision={draftRevision}
          onOpen={onOpenRow}
          onOpenReceipts={onOpenReceipts}
        />
      ))}
    </div>
  );
};

export default NotificationSummaryList;