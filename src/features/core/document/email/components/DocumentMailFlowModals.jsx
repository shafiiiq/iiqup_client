import Modal from '@/shared/components/widgets/modal/Modal';
import DocumentMailChoiceModal from './DocumentMailChoiceModal';
import DocumentEmailModal from './DocumentEmailModal';
import { MAIL_FLOW_STEP } from '../constants/document.email.constant';
import { buildMailAppOptions, buildSendModeOptions, buildReplyOptions } from '../helper/document.mail.option.helper';

const resolveModeMessage = (flow) => {
  if (flow.errorMessage) return flow.errorMessage;
  if (flow.connection?.connected) return `Connected as ${flow.connection.gmailAddress}`;
  return 'Connect Gmail once to use Draft and Reply';
};

const resolveReplyMessage = (flow) => flow.errorMessage || 'Search your Gmail by subject, sender or document reference';

const resolveReplyEmptyText = (flow) => {
  if (flow.isSearchingReplies) return 'Searching...';
  return flow.replySearchText.trim() ? 'No emails found' : '';
};

function DocumentMailFlowModals({ flow, ...directEmailTextProps }) {
  return (
    <>
      {flow.step === MAIL_FLOW_STEP.APP && (
        <DocumentMailChoiceModal
          title="Choose Mail App"
          message={flow.errorMessage}
          options={buildMailAppOptions()}
          isBusy={flow.isBusy}
          onSelect={flow.chooseMailApp}
          onClose={flow.closeMailFlow}
        />
      )}

      {flow.step === MAIL_FLOW_STEP.MODE && (
        <DocumentMailChoiceModal
          title="How do you want to send?"
          message={resolveModeMessage(flow)}
          options={buildSendModeOptions(Boolean(flow.connection?.connected))}
          isBusy={flow.isBusy || !flow.connection}
          onSelect={flow.chooseSendMode}
          onBack={flow.backToMailAppStep}
          onClose={flow.closeMailFlow}
        />
      )}

      {flow.step === MAIL_FLOW_STEP.REPLIES && (
        <DocumentMailChoiceModal
          title="Reply To Email"
          message={resolveReplyMessage(flow)}
          options={buildReplyOptions(flow.replyCandidates)}
          isBusy={flow.isBusy}
          onSelect={flow.chooseReplyCandidate}
          onBack={flow.backToModeStep}
          onClose={flow.closeMailFlow}
          searchValue={flow.replySearchText}
          onSearchChange={flow.changeReplySearch}
          searchPlaceholder="Search emails"
          emptyText={resolveReplyEmptyText(flow)}
        />
      )}

      <Modal
        isOpen={flow.step === MAIL_FLOW_STEP.NOT_IMPLEMENTED}
        onClose={flow.closeMailFlow}
        type="warning"
        title="Not Implemented Yet"
        message="This mail app is not supported yet. Please choose Gmail."
        buttonText="OK"
        onButtonClick={flow.closeMailFlow}
      />

      <DocumentEmailModal flow={flow.directEmail} {...directEmailTextProps} />
    </>
  );
}

export default DocumentMailFlowModals;