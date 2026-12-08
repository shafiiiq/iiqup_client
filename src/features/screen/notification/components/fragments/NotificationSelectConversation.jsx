import { renderComponentIcon } from '@/shared/components/icons/icon.render';

const NotificationSelectConversation = () => (
  <div className="features screen notification select-conversation">
    <span className="features screen notification empty-icon">
      {renderComponentIcon('IconlyNotification', 56, 'currentColor')}
    </span>
    <h3>Select an alert</h3>
    <p>Choose a category or person from the list to open the conversation.</p>
  </div>
);

export default NotificationSelectConversation;