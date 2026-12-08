import { useEffect, useMemo, useState } from 'react';
import {
  NOTIFICATION_READ_LESS_LABEL,
  NOTIFICATION_READ_MORE_LABEL,
  NOTIFICATION_READ_MORE_WORD_LIMIT,
} from '../../constants/notification.read.more';
import { truncateTextByWords } from '../../utils/notification.text.truncate';
import NotificationMentionText from './NotificationMentionText';

const EMPTY_MENTION_NAMES = [];

const NotificationExpandableText = ({
  text,
  mentionNames = EMPTY_MENTION_NAMES,
  className,
  isAlwaysExpanded = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const truncated = useMemo(() => truncateTextByWords(text, NOTIFICATION_READ_MORE_WORD_LIMIT), [text]);

  useEffect(() => {
    setIsExpanded(false);
  }, [text]);

  const isShowingFullText = isAlwaysExpanded || isExpanded || !truncated.isTruncated;

  return (
    <>
      <NotificationMentionText
        text={isShowingFullText ? text : truncated.text}
        mentionNames={mentionNames}
        className={className}
      />
      {truncated.isTruncated && !isAlwaysExpanded && (
        <button
          type="button"
          className="features screen notification text-button"
          onClick={() => setIsExpanded((current) => !current)}
        >
          {isExpanded ? NOTIFICATION_READ_LESS_LABEL : NOTIFICATION_READ_MORE_LABEL}
        </button>
      )}
    </>
  );
};

export default NotificationExpandableText;