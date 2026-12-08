import { apiRequest } from '@/features/core/network/api/api.request';
import { readResponseBody } from '@/features/core/messaging/notification/api/notification.response';
import { uploadNotificationFile } from './notification.attachment.service';

const CATEGORY_AVATAR_KEY_PREFIX = 'notifications/categories';

export const uploadCategoryAvatar = async (categoryKey, file) => {
  const { filePath } = await uploadNotificationFile(
    { context: 'category', entityId: categoryKey, keyPrefix: CATEGORY_AVATAR_KEY_PREFIX },
    file
  );
  await readResponseBody(
    await apiRequest(`/notification/categories/${encodeURIComponent(categoryKey)}/avatar`, 'PUT', {
      filePath,
      fileName: file.name,
      mimeType: file.type,
    }),
    'Failed to update category image'
  );
  return filePath;
};