import { useAttachmentUrl } from '../../hooks/useAttachmentUrl';
import { renderComponentIcon } from '@/shared/components/icons/icon.render';

const NotificationReceiptAvatar = ({ profilePicPath }) => {
  const avatarUrl = useAttachmentUrl(profilePicPath);

  if (avatarUrl) return <img src={avatarUrl} alt="" className="features screen notification receipt-avatar" />;

  return (
    <span className="features screen notification receipt-avatar fallback">
      {renderComponentIcon('IconlyFace', 12, 'currentColor')}
    </span>
  );
};

export default NotificationReceiptAvatar;