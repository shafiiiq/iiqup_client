import { useRef, useState } from 'react';
import useSendDocumentEmail from './useSendDocumentEmail';
import {
  fetchMailboxConnection,
  authorizeMailbox,
  fetchReplyCandidates,
  createMailboxDraft,
} from '../api/document.mailbox.api';
import { loadGoogleIdentityScript, requestGoogleAuthorizationCode } from '../helper/document.mailbox.authorization.helper';
import { MAIL_APP, MAIL_FLOW_STEP, SEND_MODE, REPLY_SEARCH_DEBOUNCE_MS } from '../constants/document.email.constant';

const useDocumentMailFlow = ({ sourceKey, resolveDocumentId, resolveSavedEmails, sendEmail, onSent }) => {
  const directEmail = useSendDocumentEmail({ resolveSavedEmails, sendEmail, onSent });
  const [step, setStep] = useState(MAIL_FLOW_STEP.CLOSED);
  const [targetDocument, setTargetDocument] = useState(null);
  const [connection, setConnection] = useState(null);
  const [replyCandidates, setReplyCandidates] = useState([]);
  const [replySearchText, setReplySearchText] = useState('');
  const [isSearchingReplies, setIsSearchingReplies] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const replySearchTimerRef = useRef(null);
  const replySearchRequestRef = useRef(0);

  const resetMailFlow = () => {
    clearTimeout(replySearchTimerRef.current);
    replySearchRequestRef.current += 1;
    setStep(MAIL_FLOW_STEP.CLOSED);
    setTargetDocument(null);
    setConnection(null);
    setReplyCandidates([]);
    setReplySearchText('');
    setIsSearchingReplies(false);
    setErrorMessage('');
  };

  const openMailFlow = (selectedDocument) => {
    setTargetDocument(selectedDocument);
    setErrorMessage('');
    setStep(MAIL_FLOW_STEP.APP);
  };

  const closeMailFlow = () => {
    if (!isBusy) resetMailFlow();
  };

  const backToMailAppStep = () => {
    setErrorMessage('');
    setStep(MAIL_FLOW_STEP.APP);
  };

  const backToModeStep = () => {
    clearTimeout(replySearchTimerRef.current);
    replySearchRequestRef.current += 1;
    setIsSearchingReplies(false);
    setErrorMessage('');
    setStep(MAIL_FLOW_STEP.MODE);
  };

  const chooseMailApp = async (mailApp) => {
    if (mailApp !== MAIL_APP.GMAIL) {
      setStep(MAIL_FLOW_STEP.NOT_IMPLEMENTED);
      return;
    }

    setStep(MAIL_FLOW_STEP.MODE);
    setIsBusy(true);
    setErrorMessage('');
    try {
      const [loadedConnection] = await Promise.all([fetchMailboxConnection(), loadGoogleIdentityScript()]);
      setConnection(loadedConnection);
    } catch (error) {
      console.error('[useDocumentMailFlow] chooseMailApp:', error);
      setErrorMessage('Could not reach Gmail setup. Please try again.');
    } finally {
      setIsBusy(false);
    }
  };

  const connectMailbox = async () => {
    setIsBusy(true);
    setErrorMessage('');
    try {
      const code = await requestGoogleAuthorizationCode({ clientId: connection.clientId, scope: connection.scope });
      const savedConnection = await authorizeMailbox(code);
      setConnection((previous) => ({ ...previous, connected: true, gmailAddress: savedConnection.gmailAddress }));
    } catch (error) {
      console.error('[useDocumentMailFlow] connectMailbox:', error);
      setErrorMessage('Gmail connection was not completed.');
    } finally {
      setIsBusy(false);
    }
  };

  const openDraftTab = async (replyToMessageId) => {
    const draftTab = window.open('', '_blank');
    setIsBusy(true);
    setErrorMessage('');
    try {
      const { draftUrl } = await createMailboxDraft({
        sourceKey,
        documentId: resolveDocumentId(targetDocument),
        replyToMessageId,
      });
      if (draftTab) draftTab.location.href = draftUrl;
      else window.open(draftUrl, '_blank');
      resetMailFlow();
    } catch (error) {
      console.error('[useDocumentMailFlow] openDraftTab:', error);
      if (draftTab) draftTab.close();
      setErrorMessage('Could not create the Gmail draft. Please try again.');
    } finally {
      setIsBusy(false);
    }
  };

  const runReplySearch = async (searchText) => {
    replySearchRequestRef.current += 1;
    const requestId = replySearchRequestRef.current;

    if (!searchText.trim()) {
      setReplyCandidates([]);
      setIsSearchingReplies(false);
      return;
    }

    setIsSearchingReplies(true);
    setErrorMessage('');
    try {
      const candidates = await fetchReplyCandidates({ search: searchText.trim() });
      if (requestId === replySearchRequestRef.current) setReplyCandidates(candidates);
    } catch (error) {
      console.error('[useDocumentMailFlow] runReplySearch:', error);
      if (requestId === replySearchRequestRef.current) setErrorMessage('Could not search your Gmail. Please try again.');
    } finally {
      if (requestId === replySearchRequestRef.current) setIsSearchingReplies(false);
    }
  };

  const changeReplySearch = (searchText) => {
    setReplySearchText(searchText);
    clearTimeout(replySearchTimerRef.current);
    replySearchTimerRef.current = setTimeout(() => runReplySearch(searchText), REPLY_SEARCH_DEBOUNCE_MS);
  };

  const chooseSendMode = async (sendMode) => {
    if (sendMode === SEND_MODE.CONNECT) {
      await connectMailbox();
      return;
    }

    if (sendMode === SEND_MODE.DIRECT) {
      const selectedDocument = targetDocument;
      resetMailFlow();
      directEmail.openEmailModal(selectedDocument);
      return;
    }

    if (sendMode === SEND_MODE.DRAFT) {
      await openDraftTab();
      return;
    }

    setReplySearchText('');
    setReplyCandidates([]);
    setErrorMessage('');
    setStep(MAIL_FLOW_STEP.REPLIES);
  };

  const chooseReplyCandidate = (messageId) => openDraftTab(messageId);

  return {
    directEmail,
    step,
    connection,
    replyCandidates,
    replySearchText,
    isSearchingReplies,
    isBusy,
    errorMessage,
    openMailFlow,
    closeMailFlow,
    backToMailAppStep,
    backToModeStep,
    chooseMailApp,
    chooseSendMode,
    changeReplySearch,
    chooseReplyCandidate,
  };
};

export default useDocumentMailFlow;