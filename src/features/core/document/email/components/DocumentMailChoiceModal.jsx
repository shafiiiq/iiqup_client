import './DocumentMailChoiceModal.css';

function DocumentMailChoiceModal({ title, message, options, isBusy, onSelect, onBack, onClose }) {
  return (
    <div className="features core document email choice overlay" onClick={onClose}>
      <div className="features core document email choice dialog" onClick={(event) => event.stopPropagation()}>
        <div className="features core document email choice title">{title}</div>
        {message && <div className="features core document email choice message">{message}</div>}

        <div className="features core document email choice list">
          {options.map((option) => (
            <button
              key={option.key}
              type="button"
              className="features core document email choice option"
              disabled={isBusy}
              onClick={() => onSelect(option.key)}
            >
              <span className="features core document email choice option-label">{option.label}</span>
              <span className="features core document email choice option-description">{option.description}</span>
            </button>
          ))}
        </div>

        <div className="features core document email choice actions">
          {onBack && <button type="button" disabled={isBusy} onClick={onBack}>Back</button>}
          <button type="button" disabled={isBusy} onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default DocumentMailChoiceModal;