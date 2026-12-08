import { apiRequest } from '@/features/core/network/api/api.request';
import { readResponseBody } from '@/features/core/messaging/notification/api/notification.response';

const buildReceiptPath = (target) =>
  target.kind === 'reply'
    ? `/notification/replies/${target.id}/receipts`
    : `/notification/${target.id}/receipts`;

export const fetchReceiptDetails = async (target) => {
  const body = await readResponseBody(
    await apiRequest(buildReceiptPath(target)),
    'Failed to load delivery details'
  );
  return body.data;
};