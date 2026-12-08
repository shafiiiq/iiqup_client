const NotificationSegmentedToggle = ({ options, value, onSelect }) => (
  <div className="features screen notification segmented-toggle" role="tablist">
    {options.map((option) => {
      const isActive = option.value === value;
      return (
        <button
          key={option.value}
          type="button"
          role="tab"
          aria-selected={isActive}
          className={`features screen notification segmented-option ${isActive ? 'active' : ''}`.trim()}
          onClick={() => onSelect(option.value)}
        >
          {isActive && option.activeLabel ? option.activeLabel : option.label}
        </button>
      );
    })}
  </div>
);

export default NotificationSegmentedToggle;