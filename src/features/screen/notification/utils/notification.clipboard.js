import { resolveAttachmentUrl } from '../services/notification.attachment.service';

const convertBlobToPng = async (blob) => {
  if (blob.type === 'image/png') return blob;
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  canvas.getContext('2d').drawImage(bitmap, 0, 0);
  return new Promise((resolve, reject) => {
    canvas.toBlob((pngBlob) => (pngBlob ? resolve(pngBlob) : reject(new Error('Unable to convert image'))), 'image/png');
  });
};

export const copyTextToClipboard = (text) => navigator.clipboard.writeText(text);

export const copyFirstImageAttachment = async (attachments) => {
  const imageAttachment = attachments.find((attachment) => attachment.mimeType?.startsWith('image/'));
  if (!imageAttachment) return;
  const response = await fetch(await resolveAttachmentUrl(imageAttachment.filePath));
  const pngBlob = await convertBlobToPng(await response.blob());
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
};