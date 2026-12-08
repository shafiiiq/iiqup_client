import { notificationDraftStore } from '../drafts/notification.draft.store';
import { hasComposerDraftContent } from './notification.composer.draft';

export const resolveNotificationDraftKinds = (draftKey) => {
  const kinds = [];
  const composerDraft = notificationDraftStore.readComposer(draftKey);
  if (
    composerDraft &&
    hasComposerDraftContent({
      text: composerDraft.text,
      distribution: composerDraft.activeDistribution,
      attachmentCount: composerDraft.attachments.length,
      mediaFileCount: Object.keys(composerDraft.mediaFiles).length,
      featureLinkCount: composerDraft.featureLinks.length,
      suspendedText: composerDraft.suspendedText,
    })
  ) {
    kinds.push('alert');
  }
  const replyDraft = notificationDraftStore.readReply(draftKey);
  const hasReplyContent = Object.values(replyDraft?.drafts ?? {}).some(
    (reply) => reply.text.trim().length > 0 || reply.attachments.length > 0
  );
  if (hasReplyContent) kinds.push('reply');
  return kinds;
};