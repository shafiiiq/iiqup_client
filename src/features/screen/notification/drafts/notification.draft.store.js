const composerDrafts = new Map();
const replyDrafts = new Map();

export const notificationDraftStore = {
  readComposer: (draftKey) => composerDrafts.get(draftKey) ?? null,
  writeComposer: (draftKey, snapshot) => {
    composerDrafts.set(draftKey, snapshot);
  },
  readReply: (draftKey) => replyDrafts.get(draftKey) ?? null,
  writeReply: (draftKey, snapshot) => {
    replyDrafts.set(draftKey, snapshot);
  },
};