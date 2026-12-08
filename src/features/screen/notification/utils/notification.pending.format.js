const MAX_DISPLAY_COUNT = 99;

const formatCount = (count) => (count > MAX_DISPLAY_COUNT ? `${MAX_DISPLAY_COUNT}+` : String(count));

export const formatParticipantCount = (count) => `${count} ${count === 1 ? 'participant' : 'participants'}`;

export const formatPendingSummary = (alertCount, replyCount) => {
  const parts = [];
  if (alertCount > 0) parts.push(`${formatCount(alertCount)} ${alertCount === 1 ? 'alert' : 'alerts'}`);
  if (replyCount > 0) parts.push(`${formatCount(replyCount)} ${replyCount === 1 ? 'reply' : 'replies'}`);
  return parts.join(' & ');
};