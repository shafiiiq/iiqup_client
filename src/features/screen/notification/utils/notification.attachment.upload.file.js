import { resolveAttachmentUrl } from '../services/notification.attachment.service';

export const toUploadFile = async (attachment) => {
  const response = await fetch(await resolveAttachmentUrl(attachment.filePath));
  if (!response.ok) throw new Error('Unable to read attachment');
  const blob = await response.blob();
  return new File([blob], attachment.fileName, { type: attachment.mimeType || blob.type });
};