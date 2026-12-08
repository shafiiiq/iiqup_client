import { useState } from 'react';
import NotificationForwardBar from './NotificationForwardBar';
import NotificationListHeader from './NotificationListHeader';
import NotificationMarkAllReadButton from './NotificationMarkAllReadButton';
import NotificationReceiptSheet from './NotificationReceiptSheet';
import NotificationSummaryList from './NotificationSummaryList';

const NotificationListPane = ({ workspace }) => {
  const [receiptTarget, setReceiptTarget] = useState(null);
  const isForwardMode = Boolean(workspace.forwardTarget);

  return (
    <aside className="features screen notification list-pane">
      <NotificationListHeader
        mentionCount={workspace.mentionCount}
        viewMode={workspace.viewMode}
        onSelectViewMode={workspace.setViewMode}
        onPressMentions={workspace.mentions.openFirst}
        onPressAddCategory={workspace.categoryCreation.open}
      />
      <div className="features screen notification list-scroll">
        <NotificationSummaryList
          mode={workspace.viewMode}
          categories={workspace.summaries.categories}
          people={workspace.summaries.people}
          isLoading={workspace.summaries.isLoading}
          searchTerm={workspace.searchTerm}
          selectedKey={workspace.selectedKey}
          draftRevision={workspace.draftRevision}
          forwardRow={workspace.forwardRow}
          isForwardMode={isForwardMode}
          onOpenRow={workspace.openRow}
          onOpenReceipts={setReceiptTarget}
        />
      </div>
      <NotificationMarkAllReadButton
        isVisible={workspace.canMarkAllRead && !isForwardMode}
        onPress={workspace.markAllRead}
      />
      {isForwardMode && (
        <NotificationForwardBar
          isSelectionMade={Boolean(workspace.forwardRow)}
          onCancel={workspace.cancelForward}
          onForward={workspace.confirmForward}
        />
      )}
      <NotificationReceiptSheet target={receiptTarget} onClose={() => setReceiptTarget(null)} />
    </aside>
  );
};

export default NotificationListPane;