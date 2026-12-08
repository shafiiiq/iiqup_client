const MentionHighlightText = ({ segments, scrollOffset, className }) => (
  <div className={className} aria-hidden="true">
    <div className="features screen notification ghost-text" style={{ transform: `translateY(${-scrollOffset}px)` }}>
      {segments.map((segment, index) => (
        <span key={index} className={segment.isMention ? 'features screen notification mention-highlight' : undefined}>
          {segment.text}
        </span>
      ))}
    </div>
  </div>
);

export default MentionHighlightText;