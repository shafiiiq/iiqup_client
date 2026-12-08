import { useState } from 'react';
import { renderComponentIcon } from '@/shared/components/icons/icon.render';
import Loader from '@/shared/components/widgets/loader/spinner/Spinner';
import { CATEGORY_MEMBER_PREVIEW_LIMIT } from '../../constants/notification.category.details';
import NotificationAvatar from './NotificationAvatar';
import NotificationCategoryMemberRow from './NotificationCategoryMemberRow';

const NotificationCategoryMembersPanel = ({
  members,
  currentUserCode,
  isLoading,
  isAddingMember,
  isRemoveMode,
  query,
  suggestions,
  onChangeQuery,
  onAddMember,
  onRemoveMember,
  onPressAddMember,
  onPressRemoveMode,
}) => {
  const [isShowingAllMembers, setIsShowingAllMembers] = useState(false);
  const visibleMembers = isShowingAllMembers ? members : members.slice(0, CATEGORY_MEMBER_PREVIEW_LIMIT);
  const hasHiddenMembers = !isShowingAllMembers && members.length > CATEGORY_MEMBER_PREVIEW_LIMIT;

  return (
    <div className="features screen notification members-panel">
      {isLoading && members.length === 0 && (
        <div className="features screen notification loading">
          <Loader />
        </div>
      )}
      {visibleMembers.map((member) => (
        <NotificationCategoryMemberRow
          key={member.uniqueCode}
          member={member}
          isCurrentUser={member.uniqueCode === currentUserCode}
          isRemoveVisible={isRemoveMode}
          onRemove={onRemoveMember}
        />
      ))}
      {hasHiddenMembers && (
        <button type="button" className="features screen notification text-button" onClick={() => setIsShowingAllMembers(true)}>
          Show all
        </button>
      )}
      {isAddingMember && (
        <>
          <input
            className="features screen notification overlay-search-input"
            value={query}
            onChange={(event) => onChangeQuery(event.target.value)}
            placeholder="Search by name..."
            autoFocus
          />
          {suggestions.map((candidate) => (
            <button
              key={candidate.uniqueCode}
              type="button"
              className="features screen notification member-row"
              onClick={() => onAddMember(candidate)}
            >
              <NotificationAvatar profilePicPath={candidate.profilePicPath} isCompact />
              <span className="features screen notification member-info">
                <strong>{candidate.name}</strong>
                {candidate.designation && <span>{candidate.designation}</span>}
              </span>
              <span className="features screen notification more-text">Add</span>
            </button>
          ))}
        </>
      )}
      <div className="features screen notification members-actions">
        <button
          type="button"
          className={`features screen notification media-button ${isAddingMember ? 'active' : ''}`.trim()}
          onClick={onPressAddMember}
        >
          {renderComponentIcon('IconlyPlus', 18, 'currentColor')}
          Add member
        </button>
        <button
          type="button"
          className={`features screen notification media-button ${isRemoveMode ? 'danger' : ''}`.trim()}
          onClick={onPressRemoveMode}
        >
          {renderComponentIcon('IconlyDelete', 18, 'currentColor')}
          Remove member
        </button>
      </div>
    </div>
  );
};

export default NotificationCategoryMembersPanel;