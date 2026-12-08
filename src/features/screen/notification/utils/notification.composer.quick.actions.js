import {
  NEW_CATEGORY_LABEL,
  NEW_FEATURE_LABEL,
  STOP_STORE_DATA_LABEL,
  STORE_DATA_LABEL,
} from '../constants/notification.composer';

export const buildComposerQuickActions = (composer) => {
  if (composer.isStoredAsFeature) {
    return [{ key: 'stopStore', label: STOP_STORE_DATA_LABEL, onPress: composer.toggleStoreAsFeature }];
  }
  if (!composer.hasDraft) return [];
  if (composer.activeDistribution) return [];
  if (composer.storeDistribution) {
    return [{ key: 'store', label: STORE_DATA_LABEL, onPress: composer.toggleStoreAsFeature }];
  }
  if (composer.hasCategory) return [];
  return [
    { key: 'newCategory', label: NEW_CATEGORY_LABEL, onPress: composer.startNewCategory },
    { key: 'newFeature', label: NEW_FEATURE_LABEL, onPress: composer.startNewFeature },
  ];
};