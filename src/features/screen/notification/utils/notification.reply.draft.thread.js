export const resolveReplyDraftThreadId = (openThreadId, drafts) => {
  if (openThreadId) return openThreadId;
  const draftEntry = Object.entries(drafts).find(
    ([, draft]) => draft.text.trim().length > 0 || draft.attachments.length > 0
  );
  return draftEntry ? draftEntry[0] : null;
};