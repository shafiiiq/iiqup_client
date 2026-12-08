import { DEFAULT_CATEGORY_ICON, NOTIFICATION_TAB_ICONS } from '../constants/notification.tabs';

export const resolveCategoryIcon = (tabId) => NOTIFICATION_TAB_ICONS[tabId] ?? DEFAULT_CATEGORY_ICON;