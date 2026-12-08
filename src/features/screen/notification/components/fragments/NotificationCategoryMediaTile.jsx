import { useAttachmentUrl } from '../../hooks/useAttachmentUrl';
import { resolvePreviewKind } from '../../utils/notification.attachment.kind';
import { renderComponentIcon } from '@/shared/components/icons/icon.render';

const MEDIA_ICONS = { video: 'IconlyVideo', audio: 'IconlyVoice2', document: 'IconlyDocument' };

const NotificationCategoryMediaTile = ({ attachment }) => {
  const attachmentUrl = useAttachmentUrl(attachment.filePath);
  const kind = resolvePreviewKind(attachment.mimeType, attachment.fileName);

  return (
    <button
      type="button"
      className="features screen notification media-tile"
      disabled={!attachmentUrl}
      onClick={() => window.open(attachmentUrl, '_blank', 'noreferrer')}
    >
      {kind === 'image' && attachmentUrl ? (
        <img src={attachmentUrl} alt={attachment.fileName} className="features screen notification media-tile-image" />
      ) : (
        renderComponentIcon(MEDIA_ICONS[kind] ?? MEDIA_ICONS.document, 28, 'currentColor')
      )}
    </button>
  );
};

export default NotificationCategoryMediaTile;