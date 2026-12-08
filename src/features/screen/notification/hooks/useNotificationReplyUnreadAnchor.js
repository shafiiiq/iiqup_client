import { useEffect, useState } from 'react';

export const useNotificationReplyUnreadAnchor = (replies) => {
  const [anchorReplyId, setAnchorReplyId] = useState(null);

  useEffect(() => {
    if (anchorReplyId) return;
    const firstUnreadReply = replies.find((reply) => !reply.isViewedByMe);
    if (firstUnreadReply) setAnchorReplyId(firstUnreadReply._id);
  }, [anchorReplyId, replies]);

  return anchorReplyId;
};