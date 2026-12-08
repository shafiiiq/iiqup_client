import NotificationAvatar from './NotificationAvatar';

const NotificationCategoryMemberRow = ({ member, isCurrentUser, isRemoveVisible, onRemove }) => (
  <div className="features screen notification member-row">
    <NotificationAvatar profilePicPath={member.profilePicPath} isCompact />
    <span className="features screen notification member-info">
      <strong>{isCurrentUser ? `${member.name} (You)` : member.name}</strong>
      {member.designation && <span>{member.designation}</span>}
    </span>
    {isRemoveVisible && (
      <button type="button" className="features screen notification text-button attention" onClick={() => onRemove(member)}>
        Remove
      </button>
    )}
  </div>
);

export default NotificationCategoryMemberRow;