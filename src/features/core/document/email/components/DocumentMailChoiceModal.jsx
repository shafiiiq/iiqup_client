import { renderComponentIcon } from '@/shared/components/icons/icon.render';
import { CHOICE_ICON_SIZE } from '../constants/document.email.constant';
import './DocumentMailChoiceModal.css';

function DocumentMailChoiceModal({
  title,
  message,
  options,
  isBusy,
  onSelect,
  onBack,
  onClose,
  searchValue,
  onSearchChange,
  searchPlaceholder,
  emptyText,
}) {
  const isSearchable = Boolean(onSearchChange);

  return (
    <div className="features core document email choice overlay" onClick={onClose}>
      <div className="features core document email choice dialog" onClick={(event) => event.stopPropagation()}>
        <div className="features core document email choice title">{title}</div>
        {message && <div className="features core document email choice message">{message}</div>}

        {isSearchable && (
          <input
            type="text"
            autoFocus
            className="features core document email choice search"
            value={searchValue}
            placeholder={searchPlaceholder}
            onChange={(event) => onSearchChange(event.target.value)}
          />
        )}

        <div className="features core document email choice grid" data-searchable={isSearchable}>
          {options.map((option) => (
            <button
              key={option.key}
              type="button"
              className="features core document email choice option"
              disabled={isBusy}
              onClick={() => onSelect(option.key)}
            >
              <span className="features core document email choice option-icon">
                {renderComponentIcon(option.icon, CHOICE_ICON_SIZE)}
              </span>
              <span className="features core document email choice option-label">{option.label}</span>
              <span className="features core document email choice option-description">{option.description}</span>
            </button>
          ))}
          {!options.length && emptyText && (
            <div className="features core document email choice empty">{emptyText}</div>
          )}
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