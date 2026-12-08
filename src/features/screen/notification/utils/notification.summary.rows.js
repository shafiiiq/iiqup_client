import { NOTIFICATION_VIEW_MODES } from '../constants/notification.tabs';
import { buildSummaryRowKey } from './notification.conversation';
import { resolveCategoryIcon } from './notification.category.icon';

const buildCategoryRows = (categories) =>
  categories.map((summary) => ({
    id: summary.tab.id,
    title: summary.tab.label,
    tabId: summary.tab.id,
    pendingCount: summary.pendingCount,
    pendingReplyCount: summary.pendingReplyCount,
    event: summary.latestEvent,
    iconName: resolveCategoryIcon(summary.tab.id),
    avatarPath: summary.tab.avatarPath ?? '',
    person: null,
    categoryTab: summary.tab.tab === 'category' ? summary.tab : null,
  }));

const buildPersonRows = (people) =>
  people.map((summary) => ({
    id: summary.person.uniqueCode,
    title: summary.person.name,
    tabId: 'all',
    pendingCount: summary.pendingCount,
    pendingReplyCount: summary.pendingReplyCount,
    event: summary.latestEvent,
    iconName: null,
    avatarPath: '',
    person: summary.person,
    categoryTab: null,
  }));

export const buildSummaryKey = buildSummaryRowKey;

export const buildSummaryRows = (mode, categories, people) =>
  mode === NOTIFICATION_VIEW_MODES.CATEGORY ? buildCategoryRows(categories) : buildPersonRows(people);