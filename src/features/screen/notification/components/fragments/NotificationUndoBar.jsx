const NotificationUndoBar = ({ entry, onUndo }) => {
  if (!entry) return null;

  return (
    <div className="features screen notification undo-bar">
      <span>{entry.label}</span>
      <button type="button" className="features screen notification text-button" onClick={onUndo}>
        Undo
      </button>
    </div>
  );
};

export default NotificationUndoBar;