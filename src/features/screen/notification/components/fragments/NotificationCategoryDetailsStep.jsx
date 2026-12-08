import NotificationCategoryAvatarPicker from './NotificationCategoryAvatarPicker';

const NotificationCategoryDetailsStep = ({ avatarFile, name, showsNameField, onChangeName, onPickAvatar }) => (
  <div className="features screen notification setup-details">
    <div className="features screen notification setup-avatar-row">
      <NotificationCategoryAvatarPicker avatarFile={avatarFile} onPress={onPickAvatar} />
      <span className="features screen notification time">Add image (optional)</span>
    </div>
    {showsNameField && (
      <input
        className="features screen notification overlay-search-input"
        value={name}
        onChange={(event) => onChangeName(event.target.value)}
        placeholder="Category / Group name"
      />
    )}
  </div>
);

export default NotificationCategoryDetailsStep;