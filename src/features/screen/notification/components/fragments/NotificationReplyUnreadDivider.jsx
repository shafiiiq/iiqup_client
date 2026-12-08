const NotificationReplyUnreadDivider = ({ count }) => (
  <div className="features screen notification unread-divider-wrap">
    <span className="features screen notification unread-divider-pill">
      {`${count} unread ${count === 1 ? 'reply' : 'replies'}`}
    </span>
  </div>
);

export default NotificationReplyUnreadDivider;