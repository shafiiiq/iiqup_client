import { formatNotificationTime } from '../../utils/notification.time.format';
import NotificationAvatar from './NotificationAvatar';

const NotificationReceiptSection = ({ title, users }) => (
  <>
    <span className="features screen notification overlay-section-label">{`${title} (${users.length})`}</span>
    {users.length === 0 && <span className="features screen notification overlay-empty">No one yet</span>}
    {users.map((user) => (
      <div key={user.uniqueCode} className="features screen notification member-row">
        <NotificationAvatar profilePicPath={user.profilePicPath} isCompact />
        <span className="features screen notification member-info">
          <strong>{user.name}</strong>
          {user.designation && <span>{user.designation}</span>}
        </span>
        {user.at && <span className="features screen notification time">{formatNotificationTime(user.at)}</span>}
      </div>
    ))}
  </>
);

export default NotificationReceiptSection;