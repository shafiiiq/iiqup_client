import { useCallback, useState } from 'react';
import { useAlert } from '@/shared/context/AlertContext';
import { createNotificationCategory } from '../services/notification.category.service';
import {
  buildCategoryConversation,
  buildConversationKey,
  resolveConversationTab,
} from '../utils/notification.conversation';

export const useCategoryPickerActions = ({ composer, draftKey, onOpenConversation, onRequestCategoryCreation }) => {
  const { showAlert } = useAlert();
  const [isCreating, setIsCreating] = useState(false);

  const openCategory = useCallback(
    (conversation) => {
      const targetDraftKey = buildConversationKey(resolveConversationTab(conversation));
      if (targetDraftKey === draftKey) composer.clearCategoryTrigger();
      else composer.transferDraftTo(targetDraftKey);
      onOpenConversation(conversation);
    },
    [composer, draftKey, onOpenConversation]
  );

  const selectCategory = useCallback(
    async (suggestion) => {
      if (suggestion.isAction) {
        composer.clearCategoryTrigger();
        onRequestCategoryCreation();
        return;
      }
      if (!suggestion.isNew) {
        openCategory(buildCategoryConversation(suggestion.key, suggestion.label));
        return;
      }
      if (isCreating) return;
      setIsCreating(true);
      try {
        const category = await createNotificationCategory({ label: suggestion.label, uniqueCodes: [] });
        openCategory(buildCategoryConversation(category.key, category.label, category.avatarPath, true));
      } catch (error) {
        showAlert(error instanceof Error ? error.message : 'Something went wrong', 'error', '--color-primary');
      } finally {
        setIsCreating(false);
      }
    },
    [composer, isCreating, onRequestCategoryCreation, openCategory, showAlert]
  );

  return { selectCategory };
};