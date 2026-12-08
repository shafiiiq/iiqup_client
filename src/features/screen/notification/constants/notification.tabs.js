export const ALL_NOTIFICATION_TAB = { id: 'all', tab: 'all', label: 'All', pendingCount: 0 };

export const ALL_NOTIFICATION_CONVERSATION = { tabId: ALL_NOTIFICATION_TAB.id, title: ALL_NOTIFICATION_TAB.label };

export const NOTIFICATION_TAB_ICONS = {
  all: 'IconlyNotification',
  unread: 'IconlyMailUnread',
  mentions: 'IconlyMention',
};

export const DEFAULT_CATEGORY_ICON = 'FolderIcon';

export const NOTIFICATION_VIEW_MODES = {
  CATEGORY: 'category',
  PERSON: 'person',
};

export const NOTIFICATION_VIEW_MODE_OPTIONS = [
  { value: NOTIFICATION_VIEW_MODES.CATEGORY, label: 'Category', activeLabel: 'View as category' },
  { value: NOTIFICATION_VIEW_MODES.PERSON, label: 'Person', activeLabel: 'View as person' },
];