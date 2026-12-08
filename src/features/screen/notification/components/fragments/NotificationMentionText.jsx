import { useMemo } from 'react';
import { splitTextByMentions } from '../../utils/notification.mention.utils';

const NotificationMentionText = ({ text, mentionNames, className }) => {
  const segments = useMemo(() => splitTextByMentions(text, mentionNames), [text, mentionNames]);

  return (
    <p className={className}>
      {segments.map((segment, index) =>
        segment.isMention ? (
          <span key={index} className="features screen notification mention-highlight">
            {segment.text}
          </span>
        ) : (
          segment.text
        )
      )}
    </p>
  );
};

export default NotificationMentionText;