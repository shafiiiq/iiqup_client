import Modal from '@/shared/components/widgets/modal/Modal';
import { MODAL_MODE } from '@/shared/components/widgets/modal/modalModes';

function MaintenancePostConfirmModal({ isOpen, onPost, onSkipPost, onCancel }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      mode={MODAL_MODE.DIALOG}
      type="warning"
      title="Post in Maintenance Group?"
      message="Do you want to post in Maintenance Group?"
      buttonText="Yes, Post"
      secondaryButtonText="No, Save Only"
      onButtonClick={onPost}
      onSecondaryClick={onSkipPost}
    />
  );
}

export default MaintenancePostConfirmModal;