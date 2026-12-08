import { ALL_NOTIFICATION_TAB } from '../constants/notification.tabs';

const BUILT_IN_TAB_IDS = ['unread', 'mentions'];

export const resolveConversationTab = (conversation) => {
  const label = conversation.title || ALL_NOTIFICATION_TAB.label;
  if (conversation.categoryKey) {
    return {
      id: conversation.tabId ?? conversation.categoryKey,
      tab: 'category',
      categoryKey: conversation.categoryKey,
      avatarPath: conversation.avatarPath,
      label,
      pendingCount: 0,
    };
  }
  const builtInTabId = BUILT_IN_TAB_IDS.includes(conversation.tabId) ? conversation.tabId : 'all';
  return {
    id: builtInTabId,
    tab: builtInTabId,
    personCode: conversation.personCode,
    avatarPath: conversation.avatarPath,
    label,
    pendingCount: 0,
  };
};

export const buildConversationKey = (tab) => `${tab.id}:${tab.categoryKey ?? ''}:${tab.personCode ?? ''}`;

export const buildCategoryConversation = (categoryKey, title, avatarPath = '', isSetupPending = false) => ({
  tabId: `category:${categoryKey}`,
  categoryKey,
  title,
  avatarPath,
  isSetupPending,
});

export const buildSummaryRowConversation = (row) => ({
  tabId: row.tabId,
  categoryKey: row.categoryTab?.categoryKey,
  title: row.title,
  avatarPath: row.person?.profilePicPath ?? row.avatarPath,
  personCode: row.person?.uniqueCode,
});

export const buildSummaryRowKey = (row) => buildConversationKey(resolveConversationTab(buildSummaryRowConversation(row)));