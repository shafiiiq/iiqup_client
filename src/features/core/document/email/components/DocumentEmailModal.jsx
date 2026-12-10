import Modal from '@/shared/components/widgets/modal/Modal';

function DocumentEmailModal({ flow, title, message, fieldLabel, fieldPlaceholder }) {
  return (
    <Modal
      isOpen={flow.isOpen}
      onClose={flow.closeEmailModal}
      type="form"
      modalWidth="760px"
      title={title}
      message={flow.errorMessage || message}
      buttonText={flow.isSending ? 'Sending...' : 'Send'}
      onButtonClick={flow.submitEmail}
      secondaryButtonText="Cancel"
      onSecondaryClick={flow.closeEmailModal}
      formFields={[{ name: 'emails', label: fieldLabel, type: 'text', placeholder: fieldPlaceholder, required: true }]}
      formValues={{ emails: flow.emailText }}
      onFormChange={flow.changeEmailText}
    />
  );
}

export default DocumentEmailModal;