import { useState } from 'react';
import { parseEmailAddresses } from '../helper/document.email.helper';

const useSendDocumentEmail = ({ resolveSavedEmails, sendEmail, onSent }) => {
  const [targetDocument, setTargetDocument] = useState(null);
  const [emailText, setEmailText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const resetState = () => {
    setTargetDocument(null);
    setEmailText('');
    setErrorMessage('');
  };

  const openEmailModal = (selectedDocument) => {
    setTargetDocument(selectedDocument);
    setEmailText(resolveSavedEmails(selectedDocument).join(', '));
    setErrorMessage('');
  };

  const closeEmailModal = () => {
    if (isSending) return;
    resetState();
  };

  const changeEmailText = (fieldName, value) => setEmailText(value);

  const submitEmail = async () => {
    const emails = parseEmailAddresses(emailText);
    if (!emails.length) {
      setErrorMessage('Please enter at least one valid email address');
      return;
    }

    setIsSending(true);
    try {
      await sendEmail({ documentRecord: targetDocument, emails });
      resetState();
      if (onSent) await onSent();
    } catch (error) {
      console.error('[useSendDocumentEmail] submitEmail:', error);
      setErrorMessage('Failed to send email. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  return {
    isOpen: Boolean(targetDocument),
    emailText,
    isSending,
    errorMessage,
    openEmailModal,
    closeEmailModal,
    changeEmailText,
    submitEmail,
  };
};

export default useSendDocumentEmail;