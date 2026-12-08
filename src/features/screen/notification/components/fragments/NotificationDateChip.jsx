const NotificationDateChip = ({ label, isVisible }) => {
  if (!label) return null;

  return (
    <div className={`features screen notification date-chip-wrap ${isVisible ? 'visible' : ''}`.trim()}>
      <span className="features screen notification date-chip">{label}</span>
    </div>
  );
};

export default NotificationDateChip;