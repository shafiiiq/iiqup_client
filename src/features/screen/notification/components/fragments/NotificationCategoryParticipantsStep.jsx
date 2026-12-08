import { renderComponentIcon } from '@/shared/components/icons/icon.render';
import Loader from '@/shared/components/widgets/loader/spinner/Spinner';
import NotificationAvatar from './NotificationAvatar';

const NotificationCategoryParticipantsStep = ({ draft }) => (
  <>
    {draft.participants.length > 0 && (
      <div className="features screen notification edit-attachment-list">
        {draft.participants.map((participant) => (
          <span key={participant.uniqueCode} className="features screen notification edit-attachment-chip">
            {participant.name}
            <button type="button" onClick={() => draft.toggleParticipant(participant)}>
              {renderComponentIcon('IconlyClose', 14, 'currentColor')}
            </button>
          </span>
        ))}
      </div>
    )}
    <span className="features screen notification overlay-section-label">Add Participant</span>
    <input
      className="features screen notification overlay-search-input"
      value={draft.query}
      onChange={(event) => draft.setQuery(event.target.value)}
      placeholder="Search people..."
    />
    {draft.isSearching && (
      <div className="features screen notification loading">
        <Loader />
      </div>
    )}
    {draft.candidates.map((candidate) => (
      <button
        key={candidate.uniqueCode}
        type="button"
        className="features screen notification member-row"
        onClick={() => draft.toggleParticipant(candidate)}
      >
        <NotificationAvatar profilePicPath={candidate.profilePicPath} isCompact />
        <span className="features screen notification member-info">
          <strong>{candidate.name}</strong>
          {candidate.designation && <span>{candidate.designation}</span>}
        </span>
        <span
          className={`features screen notification select-circle ${
            draft.selectedCodes.includes(candidate.uniqueCode) ? 'selected' : ''
          }`.trim()}
        />
      </button>
    ))}
  </>
);

export default NotificationCategoryParticipantsStep;