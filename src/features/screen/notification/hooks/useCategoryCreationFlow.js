import { useCallback, useState } from 'react';
import { useAlert } from '@/shared/context/AlertContext';
import { uploadCategoryAvatar } from '../services/notification.category.avatar.service';
import { createNotificationCategory } from '../services/notification.category.service';
import { buildCategoryConversation } from '../utils/notification.conversation';

export const useCategoryCreationFlow = ({ onCreated }) => {
  const { showAlert } = useAlert();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const open = useCallback(() => setIsOpen(true), []);

  const close = useCallback(() => setIsOpen(false), []);

  const submit = useCallback(
    async (values) => {
      if (isSubmitting) return;
      setIsSubmitting(true);
      try {
        const category = await createNotificationCategory({ label: values.name, uniqueCodes: values.participantCodes });
        const avatarPath = values.avatarFile ? await uploadCategoryAvatar(category.key, values.avatarFile) : '';
        setIsOpen(false);
        onCreated(buildCategoryConversation(category.key, category.label, avatarPath));
      } catch (error) {
        showAlert(error instanceof Error ? error.message : 'Something went wrong', 'error', '--color-primary');
      } finally {
        setIsSubmitting(false);
      }
    },
    [isSubmitting, onCreated, showAlert]
  );

  return { isOpen, isSubmitting, open, close, submit };
};