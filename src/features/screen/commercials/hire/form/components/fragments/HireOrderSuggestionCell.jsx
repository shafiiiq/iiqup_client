import RichField from '@/shared/components/widgets/input/RichField';
import { stripHtml } from '@/shared/components/widgets/input/richText';
import LoadMoreSentinel from '@/features/screen/commercials/quotation/list/components/fragments/LoadMoreSentinel';
import HireOrderSuggestionSkeleton from './HireOrderSuggestionSkeleton';

function HireOrderSuggestionCell({
  value,
  placeholder,
  isOpen,
  suggestions,
  isSearching,
  isLoadingMore,
  hasMore,
  onFocus,
  onChange,
  onSelect,
  onLoadMore,
}) {
  const hasContent = isSearching || suggestions.length > 0;

  return (
    <span className="features screen hire order suggestion-cell" data-suggestion-anchor onFocus={onFocus}>
      <RichField
        multiline
        className="features screen hire order table-input description-input"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
      {isOpen && hasContent && (
        <div className="features screen hire order dropdown-menu">
          <div className="features screen hire order dropdown-options suggestion-options">
            {isSearching ? (
              <HireOrderSuggestionSkeleton />
            ) : (
              suggestions.map((suggestion, index) => (
                <div
                  key={`${suggestion.isPriority ? 'priority' : 'history'}-${index}`}
                  className="features screen hire order dropdown-option suggestion-option"
                  onMouseDown={() => onSelect(suggestion.value)}
                >
                  {suggestion.isPriority && (
                    <div className="features screen hire order suggestion-priority-tag">Equipment</div>
                  )}
                  <div>{stripHtml(suggestion.value)}</div>
                </div>
              ))
            )}
            {!isSearching && (
              <>
                {isLoadingMore && <HireOrderSuggestionSkeleton count={2} />}
                <LoadMoreSentinel onVisible={onLoadMore} disabled={isLoadingMore || !hasMore} loading={false} />
              </>
            )}
          </div>
        </div>
      )}
    </span>
  );
}

export default HireOrderSuggestionCell;