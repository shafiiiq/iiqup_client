const ComposerQuickActionRow = ({ actions }) => {
  if (actions.length === 0) return null;

  return (
    <div className="features screen notification quick-action-row">
      {actions.map((action) => (
        <button
          key={action.key}
          type="button"
          className="features screen notification quick-action-button"
          onClick={action.onPress}
        >
          {action.label}
        </button>
      ))}
    </div>
  );
};

export default ComposerQuickActionRow;