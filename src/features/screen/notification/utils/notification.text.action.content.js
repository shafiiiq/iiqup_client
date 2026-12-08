import { describeReply } from './notification.reply.describe';

export const resolveNotificationShareText = (item) => (item.body.trim() ? item.body : item.title);

export const resolveReplyShareText = (reply) => describeReply(reply);