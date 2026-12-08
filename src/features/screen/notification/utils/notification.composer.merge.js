import { buildFileKey } from './notification.file.picker';

export const appendUniqueFiles = (existingFiles, incomingFiles) => {
  const knownKeys = new Set(existingFiles.map(buildFileKey));
  return [...existingFiles, ...incomingFiles.filter((file) => !knownKeys.has(buildFileKey(file)))];
};

export const joinTextBlocks = (existingText, additionalText) => {
  if (additionalText.trim().length === 0) return existingText;
  if (existingText.trim().length === 0) return additionalText;
  return `${existingText}${existingText.endsWith('\n') ? '' : '\n'}${additionalText}`;
};