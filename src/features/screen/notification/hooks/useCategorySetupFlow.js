import { useCallback, useState } from 'react';
import { useAlert } from '@/shared/context/AlertContext';
import { uploadCategoryAvatar } from '../services/notification.category.avatar.service';
import { addCategoryMembers } from '../services/notification.category.service';

export const useCategorySetupFlow = ({ categoryKey, onCompleted }) => {
  const { showAlert } = useAlert();
  const [isOpen, setIsOpen] = useState(categoryKey !== null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const close = useCallback(() => setIsOpen(false), []);

  const submit = useCallback(
    async (values) => {
      if (!categoryKey || isSubmitting) return;
      setIsSubmitting(true);
      try {
        if (values.participantCodes.length > 0) await addCategoryMembers(categoryKey, values.participantCodes);
        if (values.avatarFile) await uploadCategoryAvatar(categoryKey, values.avatarFile);
        setIsOpen(false);
        await onCompleted();
      } catch (error) {
        showAlert(error instanceof Error ? error.message : 'Something went wrong', 'error', '--color-primary');
      } finally {
        setIsSubmitting(false);
      }
    },
    [categoryKey, isSubmitting, onCompleted, showAlert]
  );

  return { isOpen, isSubmitting, close, submit };
};