const NotificationUnreadDivider = ({ count }) => (
  <div className="features screen notification unread-divider-wrap">
    <span className="features screen notification unread-divider-pill">
      {`${count} unread ${count === 1 ? 'message' : 'messages'}`}
    </span>
  </div>
);

export default NotificationUnreadDivider;