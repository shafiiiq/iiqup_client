import { toUploadFile } from './notification.attachment.upload.file';

export const shareTextWithAttachments = async (text, attachments) => {
  if (!navigator.share) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const files = await Promise.all(attachments.map(toUploadFile));
  const shareData = { text };
  if (files.length > 0 && navigator.canShare?.({ files })) shareData.files = files;
  try {
    await navigator.share(shareData);
  } catch (error) {
    if (error.name !== 'AbortError') throw error;
  }
};