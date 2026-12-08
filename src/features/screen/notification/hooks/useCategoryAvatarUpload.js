import { useCallback } from 'react';
import { useAlert } from '@/shared/context/AlertContext';
import { uploadCategoryAvatar } from '../services/notification.category.avatar.service';
import { pickFiles } from '../utils/notification.file.picker';

export const useCategoryAvatarUpload = () => {
  const { showAlert } = useAlert();

  const upload = useCallback(
    async (categoryKey) => {
      const [file] = await pickFiles({ accept: 'image/*' });
      if (!file) return null;
      try {
        return await uploadCategoryAvatar(categoryKey, file);
      } catch (error) {
        showAlert(error instanceof Error ? error.message : 'Unable to upload the image', 'error', '--color-primary');
        return null;
      }
    },
    [showAlert]
  );

  return { upload };
};