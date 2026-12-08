import { apiRequest } from '@/features/core/network/api/api.request';
import { readResponseBody } from '@/features/core/messaging/notification/api/notification.response';

const buildLikeDetailsPath = (target) =>
  target.kind === 'reply' ? `/notification/replies/${target.id}/likes` : `/notification/${target.id}/likes`;

export const fetchLikeDetails = async (target) => {
  const body = await readResponseBody(await apiRequest(buildLikeDetailsPath(target)), 'Failed to load likes');
  return body.data?.users ?? [];
};