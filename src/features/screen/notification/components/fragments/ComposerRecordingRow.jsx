import { renderComponentIcon } from '@/shared/components/icons/icon.render';
import ComposerActionButton from './ComposerActionButton';
import ComposerRecordingBar from './ComposerRecordingBar';
import ComposerVoicePreview from './ComposerVoicePreview';

const ignoreLongPress = () => undefined;

const ComposerRecordingRow = ({ recordedVoice, durationMillis, isSubmitting, onStop, onSend, onDiscard }) => (
  <div className="features screen notification composer-input-row">
    {recordedVoice && (
      <button type="button" className="features screen notification icon-button" onClick={onDiscard} disabled={isSubmitting}>
        {renderComponentIcon('IconlyClose', 24, 'currentColor')}
      </button>
    )}
    {recordedVoice ? <ComposerVoicePreview file={recordedVoice} /> : <ComposerRecordingBar durationMillis={durationMillis} />}
    <ComposerActionButton
      mode={recordedVoice ? 'send' : 'voice'}
      isRecording={!recordedVoice}
      isSubmitting={isSubmitting}
      onPress={recordedVoice ? onSend : onStop}
      onLongPress={ignoreLongPress}
    />
  </div>
);

export default ComposerRecordingRow;