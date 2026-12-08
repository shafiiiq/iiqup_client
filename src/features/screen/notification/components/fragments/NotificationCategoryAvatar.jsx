import { useAttachmentUrl } from '../../hooks/useAttachmentUrl';
import { renderComponentIcon } from '@/shared/components/icons/icon.render';

const FALLBACK_ICON_RATIO = 0.42;

const NotificationCategoryAvatar = ({ avatarPath, iconName, size }) => {
  const avatarUrl = useAttachmentUrl(avatarPath);
  const dimension = { width: size, height: size };

  if (avatarUrl) {
    return <img src={avatarUrl} alt="" className="features screen notification category-avatar" style={dimension} />;
  }

  return (
    <span className="features screen notification category-avatar fallback" style={dimension}>
      {renderComponentIcon(iconName, Math.round(size * FALLBACK_ICON_RATIO), 'currentColor')}
    </span>
  );
};

export default NotificationCategoryAvatar;