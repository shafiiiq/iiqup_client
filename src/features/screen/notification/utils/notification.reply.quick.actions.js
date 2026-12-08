import { STOP_STORE_DATA_LABEL, STORE_DATA_LABEL } from '../constants/notification.composer';

export const buildReplyQuickActions = (view) => {
  if (view.isStoredAsFeature) {
    return [{ key: 'stopStore', label: STOP_STORE_DATA_LABEL, onPress: view.onToggleStoreAsFeature }];
  }
  if (!view.canStoreAsFeature) return [];
  return [{ key: 'store', label: STORE_DATA_LABEL, onPress: view.onToggleStoreAsFeature }];
};