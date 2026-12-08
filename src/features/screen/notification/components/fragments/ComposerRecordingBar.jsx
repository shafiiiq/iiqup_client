import { formatPlaybackTime } from '../../utils/notification.time.format';

const ComposerRecordingBar = ({ durationMillis }) => (
  <div className="features screen notification recording-indicator">
    <span className="features screen notification recording-dot" />
    {formatPlaybackTime(durationMillis / 1000)}
  </div>
);

export default ComposerRecordingBar;