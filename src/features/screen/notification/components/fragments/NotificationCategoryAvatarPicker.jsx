import { useObjectUrl } from '../../hooks/useObjectUrl';
import { renderComponentIcon } from '@/shared/components/icons/icon.render';

const NotificationCategoryAvatarPicker = ({ avatarFile, onPress }) => {
  const previewUrl = useObjectUrl(avatarFile);

  return (
    <button type="button" className="features screen notification avatar-picker" onClick={onPress}>
      {previewUrl ? (
        <img src={previewUrl} alt="" className="features screen notification avatar-picker-image" />
      ) : (
        renderComponentIcon('IconlyImage', 28, 'currentColor')
      )}
      <span className="features screen notification avatar-picker-badge">
        {renderComponentIcon('IconlyPlus', 14, 'currentColor')}
      </span>
    </button>
  );
};

export default NotificationCategoryAvatarPicker;