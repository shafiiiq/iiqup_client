import { useEffect } from 'react';
import { renderComponentIcon } from '@/shared/components/icons/icon.render';
import { useCategorySetupDraft } from '../../hooks/useCategorySetupDraft';
import NotificationCategoryDetailsStep from './NotificationCategoryDetailsStep';
import NotificationCategoryParticipantsStep from './NotificationCategoryParticipantsStep';

const NotificationCategorySetupSheet = ({ isVisible, title, submitLabel, showsNameField, isSubmitting, onSubmit, onClose }) => {
  const draft = useCategorySetupDraft(isVisible);
  const { reset } = draft;
  const isParticipantsStep = draft.step === 'participants';
  const isNextDisabled = showsNameField && draft.name.trim().length === 0;

  useEffect(() => {
    if (!isVisible) reset();
  }, [isVisible, reset]);

  if (!isVisible) return null;

  const handleSubmit = () => {
    onSubmit({ name: draft.name.trim(), avatarFile: draft.avatarFile, participantCodes: draft.selectedCodes });
  };

  return (
    <div className="features screen notification overlay">
      <div className="features screen notification overlay-backdrop" onClick={onClose} />
      <div className="features screen notification overlay-panel large">
        <div className="features screen notification overlay-header">
          <button
            type="button"
            className="features screen notification icon-button"
            onClick={isParticipantsStep ? draft.goToDetails : onClose}
          >
            {renderComponentIcon(isParticipantsStep ? 'IconlyArrowLeftSmall' : 'IconlyClose', 20, 'currentColor')}
          </button>
          <div>
            <h3 className="features screen notification overlay-title">
              {isParticipantsStep ? 'Add participants' : title}
            </h3>
            {isParticipantsStep && (
              <p className="features screen notification overlay-subtitle">{`${draft.participants.length} selected`}</p>
            )}
          </div>
          {isParticipantsStep ? (
            <button
              type="button"
              className="features screen notification action-button"
              disabled={isSubmitting}
              onClick={handleSubmit}
            >
              {isSubmitting ? 'Please wait…' : submitLabel}
            </button>
          ) : (
            <button
              type="button"
              className="features screen notification action-button"
              disabled={isNextDisabled}
              onClick={draft.goToParticipants}
            >
              Next
            </button>
          )}
        </div>
        {isParticipantsStep ? (
          <NotificationCategoryParticipantsStep draft={draft} />
        ) : (
          <NotificationCategoryDetailsStep
            avatarFile={draft.avatarFile}
            name={draft.name}
            showsNameField={showsNameField}
            onChangeName={draft.setName}
            onPickAvatar={draft.pickAvatar}
          />
        )}
      </div>
    </div>
  );
};

export default NotificationCategorySetupSheet;