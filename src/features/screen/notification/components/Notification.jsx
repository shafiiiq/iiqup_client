import './Notification.css';
import './NotificationComposer.css';
import './NotificationOverlay.css';
import './NotificationExtras.css';
import './NotificationManage.css';
import './NotificationWorkspace.css';

import { useNotificationWorkspace } from '../hooks/useNotificationWorkspace';
import NotificationCategorySetupSheet from './fragments/NotificationCategorySetupSheet';
import NotificationConversationPane from './fragments/NotificationConversationPane';
import NotificationListPane from './fragments/NotificationListPane';
import NotificationMentionNavigator from './fragments/NotificationMentionNavigator';
import NotificationSelectConversation from './fragments/NotificationSelectConversation';

const Notification = () => {
  const workspace = useNotificationWorkspace();
  const { mentions, categoryCreation } = workspace;

  return (
    <div className="features screen notification workspace">
      <NotificationListPane workspace={workspace} />

      <div className="features screen notification conversation-column">
        {workspace.conversation ? (
          <NotificationConversationPane key={workspace.conversationKey} workspace={workspace} />
        ) : (
          <NotificationSelectConversation />
        )}
      </div>

      <NotificationMentionNavigator
        isVisible={mentions.isNavigating && mentions.targetCount > 1}
        canGoPrevious={mentions.canGoPrevious}
        canGoNext={mentions.canGoNext}
        onPrevious={mentions.goToPrevious}
        onNext={mentions.goToNext}
      />

      <NotificationCategorySetupSheet
        isVisible={categoryCreation.isOpen}
        title="New category"
        submitLabel="Create"
        showsNameField
        isSubmitting={categoryCreation.isSubmitting}
        onSubmit={categoryCreation.submit}
        onClose={categoryCreation.close}
      />
    </div>
  );
};

export default Notification;