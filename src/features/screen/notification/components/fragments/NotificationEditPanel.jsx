import { useMemo, useState } from 'react';
import { renderComponentIcon } from '@/shared/components/icons/icon.render';
import { useMentionSearch } from '../../hooks/useMentionSearch';
import { extractMentionedCodes, replaceTrailingMention } from '../../utils/notification.mention.utils';
import NotificationSuggestionList from './NotificationSuggestionList';

const resolveEditSource = (target) =>
  target.kind === 'reply'
    ? {
        text: target.reply.text,
        attachments: target.reply.attachments ?? [],
        hasFeatureLinks: (target.reply.featureLinks ?? []).length > 0,
        isOutgoing: Boolean(target.reply.outgoing),
      }
    : {
        text: target.initialText ?? target.item.body,
        attachments: target.item.sourceAttachments ?? [],
        hasFeatureLinks: (target.item.featureLinks ?? []).length > 0,
        isOutgoing: Boolean(target.item.outgoing),
      };

const NotificationEditPanel = ({ target, onSubmit, onClose }) => {
  const source = useMemo(() => resolveEditSource(target), [target]);
  const [text, setText] = useState(source.text);
  const [mentions, setMentions] = useState([]);
  const [removedAttachmentPaths, setRemovedAttachmentPaths] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const mentionSearch = useMentionSearch();
  const remainingAttachments = source.attachments.filter(
    (attachment) => !removedAttachmentPaths.includes(attachment.filePath)
  );
  const canSubmit =
    !isSubmitting && (text.trim().length > 0 || remainingAttachments.length > 0 || source.hasFeatureLinks);

  const handleChange = (value) => {
    setText(value);
    mentionSearch.search(value);
  };

  const handleSelectMention = (candidate) => {
    setText((previousText) => replaceTrailingMention(previousText, candidate.name));
    setMentions((previousMentions) =>
      previousMentions.some((mention) => mention.uniqueCode === candidate.uniqueCode)
        ? previousMentions
        : [...previousMentions, candidate]
    );
    mentionSearch.cancel();
  };

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      await onSubmit({
        target,
        text,
        mentionCodes: extractMentionedCodes(text.trim(), mentions),
        removedAttachmentPaths,
      });
      onClose();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to edit');
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) handleSubmit();
  };

  return (
    <div className="features screen notification overlay">
      <div className="features screen notification overlay-backdrop" onClick={onClose} />
      <div className="features screen notification overlay-panel">
        <div className="features screen notification overlay-header">
          <h3 className="features screen notification overlay-title">
            {target.kind === 'reply' ? 'Edit reply' : 'Edit message'}
          </h3>
          <button type="button" className="features screen notification icon-button" onClick={onClose}>
            {renderComponentIcon('IconlyClose', 20, 'currentColor')}
          </button>
        </div>
        {errorMessage && <span className="features screen notification error-text">{errorMessage}</span>}
        {!source.isOutgoing && remainingAttachments.length > 0 && (
          <div className="features screen notification edit-attachment-list">
            {remainingAttachments.map((attachment) => (
              <span key={attachment.filePath} className="features screen notification edit-attachment-chip">
                {attachment.fileName}
                <button
                  type="button"
                  onClick={() => setRemovedAttachmentPaths((current) => [...current, attachment.filePath])}
                >
                  {renderComponentIcon('IconlyClose', 14, 'currentColor')}
                </button>
              </span>
            ))}
          </div>
        )}
        <NotificationSuggestionList
          suggestions={mentionSearch.suggestions}
          getKey={(candidate) => candidate.uniqueCode}
          renderLabel={(candidate) => (
            <>
              <strong>{candidate.name}</strong>
              {candidate.designation && <span>{candidate.designation}</span>}
            </>
          )}
          onSelect={handleSelectMention}
        />
        <textarea
          className="features screen notification edit-textarea"
          value={text}
          onChange={(event) => handleChange(event.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isSubmitting}
          autoFocus
        />
        <button
          type="button"
          className="features screen notification action-button"
          disabled={!canSubmit}
          onClick={handleSubmit}
        >
          Save
        </button>
      </div>
    </div>
  );
};

export default NotificationEditPanel;