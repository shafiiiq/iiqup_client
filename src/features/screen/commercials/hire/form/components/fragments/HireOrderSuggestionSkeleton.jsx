import Skeleton from '@/shared/components/widgets/loader/skeleton/Skeleton';
import LoadMoreSkeleton from '@/shared/components/widgets/loader/skeleton/LoadMoreSkeleton';

const SUGGESTION_SKELETON_ROW_COUNT = 4;

function HireOrderSuggestionSkeleton({ count = SUGGESTION_SKELETON_ROW_COUNT }) {
  return (
    <LoadMoreSkeleton
      count={count}
      renderItem={() => (
        <div className="features screen hire order dropdown-option suggestion-option">
          <Skeleton width="70%" height="16px" />
        </div>
      )}
    />
  );
}

export default HireOrderSuggestionSkeleton;