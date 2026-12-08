import { useMemo, useState } from 'react';
import { renderComponentIcon } from '@/shared/components/icons/icon.render';
import Loader from '@/shared/components/widgets/loader/spinner/Spinner';
import { CATEGORY_DETAILS_TAB_OPTIONS, CATEGORY_MEDIA_PAGE_SIZE } from '../../constants/notification.category.details';
import { useCategoryAvatarUpload } from '../../hooks/useCategoryAvatarUpload';
import { useCategoryMedia } from '../../hooks/useCategoryMedia';
import { useCategoryMembers } from '../../hooks/useCategoryMembers';
import { sortMembersCurrentUserFirst } from '../../utils/notification.category.members.sort';
import { resolveCategoryIcon } from '../../utils/notification.category.icon';
import NotificationCategoryAvatar from './NotificationCategoryAvatar';
import NotificationCategoryMediaTile from './NotificationCategoryMediaTile';
import NotificationCategoryMembersPanel from './NotificationCategoryMembersPanel';
import NotificationSegmentedToggle from './NotificationSegmentedToggle';

const HERO_AVATAR_SIZE = 160;

const NotificationCategoryDetails = ({ target, currentUserCode, onClose, onAvatarChanged }) => {
  const [avatarPath, setAvatarPath] = useState(target.avatarPath ?? '');
  const [activeTab, setActiveTab] = useState('members');
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [isRemoveMode, setIsRemoveMode] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [visibleMediaCount, setVisibleMediaCount] = useState(CATEGORY_MEDIA_PAGE_SIZE);
  const categoryMembers = useCategoryMembers(target.key);
  const categoryMedia = useCategoryMedia({ categoryKey: target.key, isEnabled: activeTab === 'media' });
  const avatarUpload = useCategoryAvatarUpload();
  const isMediaTab = activeTab === 'media';
  const hasAvatar = avatarPath.length > 0;

  const sortedMembers = useMemo(
    () => sortMembersCurrentUserFirst(categoryMembers.members, currentUserCode),
    [categoryMembers.members, currentUserCode]
  );
  const visibleAttachments = categoryMedia.attachments.slice(0, visibleMediaCount);
  const hasMoreMedia = visibleMediaCount < categoryMedia.attachments.length;

  const handleEditAvatar = async () => {
    if (isUploadingAvatar) return;
    setIsUploadingAvatar(true);
    const uploadedPath = await avatarUpload.upload(target.key);
    setIsUploadingAvatar(false);
    if (!uploadedPath) return;
    setAvatarPath(uploadedPath);
    onAvatarChanged();
  };

  return (
    <div className="features screen notification overlay">
      <div className="features screen notification overlay-backdrop" onClick={onClose} />
      <div className="features screen notification overlay-panel large">
        <div className="features screen notification overlay-header">
          <span />
          <button type="button" className="features screen notification icon-button" onClick={onClose}>
            {renderComponentIcon('IconlyClose', 20, 'currentColor')}
          </button>
        </div>
        <div className="features screen notification category-hero">
          <NotificationCategoryAvatar
            avatarPath={avatarPath}
            iconName={resolveCategoryIcon(target.key)}
            size={HERO_AVATAR_SIZE}
          />
          <button
            type="button"
            className="features screen notification media-button"
            disabled={isUploadingAvatar}
            onClick={handleEditAvatar}
          >
            {renderComponentIcon(hasAvatar ? 'IconlyEdit' : 'IconlyPlus', 18, 'currentColor')}
            {hasAvatar ? 'Edit image' : 'Add image'}
          </button>
          <h3 className="features screen notification overlay-title">{target.title}</h3>
          <NotificationSegmentedToggle
            options={CATEGORY_DETAILS_TAB_OPTIONS}
            value={activeTab}
            onSelect={setActiveTab}
          />
        </div>
        {isMediaTab ? (
          <>
            {categoryMedia.isLoading && (
              <div className="features screen notification loading">
                <Loader />
              </div>
            )}
            {!categoryMedia.isLoading && categoryMedia.attachments.length === 0 && (
              <span className="features screen notification overlay-empty">No media yet</span>
            )}
            <div className="features screen notification media-grid">
              {visibleAttachments.map((attachment) => (
                <NotificationCategoryMediaTile key={attachment.filePath} attachment={attachment} />
              ))}
            </div>
            {hasMoreMedia && (
              <button
                type="button"
                className="features screen notification text-button"
                onClick={() => setVisibleMediaCount((currentCount) => currentCount + CATEGORY_MEDIA_PAGE_SIZE)}
              >
                Load more
              </button>
            )}
          </>
        ) : (
          <NotificationCategoryMembersPanel
            members={sortedMembers}
            currentUserCode={currentUserCode}
            isLoading={categoryMembers.isLoading}
            isAddingMember={isAddingMember}
            isRemoveMode={isRemoveMode}
            query={categoryMembers.query}
            suggestions={categoryMembers.suggestions}
            onChangeQuery={categoryMembers.setQuery}
            onAddMember={categoryMembers.add}
            onRemoveMember={categoryMembers.confirmRemove}
            onPressAddMember={() => setIsAddingMember((current) => !current)}
            onPressRemoveMode={() => setIsRemoveMode((current) => !current)}
          />
        )}
      </div>
    </div>
  );
};

export default NotificationCategoryDetails;