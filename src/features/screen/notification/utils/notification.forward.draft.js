import { notificationDraftStore } from '../drafts/notification.draft.store';
import { toUploadFile } from './notification.attachment.upload.file';
import { appendUniqueFiles, joinTextBlocks } from './notification.composer.merge';
import { buildConversationKey, resolveConversationTab } from './notification.conversation';

const EMPTY_COMPOSER_DRAFT = {
  text: '',
  suspendedText: '',
  activeDistribution: null,
  isStoredAsFeature: false,
  featureLinks: [],
  attachments: [],
  mediaFiles: {},
  mentions: [],
};

export const stageForwardDraft = async (conversation, target) => {
  const files = await Promise.all(target.attachments.map(toUploadFile));
  const draftKey = buildConversationKey(resolveConversationTab(conversation));
  const existingDraft = notificationDraftStore.readComposer(draftKey) ?? EMPTY_COMPOSER_DRAFT;
  const textField = existingDraft.activeDistribution ? 'suspendedText' : 'text';
  notificationDraftStore.writeComposer(draftKey, {
    ...existingDraft,
    [textField]: joinTextBlocks(existingDraft[textField], target.text),
    attachments: appendUniqueFiles(existingDraft.attachments, files),
  });
};