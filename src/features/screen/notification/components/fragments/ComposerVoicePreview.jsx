import { useObjectUrl } from '../../hooks/useObjectUrl';

const ComposerVoicePreview = ({ file }) => {
  const previewUrl = useObjectUrl(file);

  return (
    <audio
      src={previewUrl ?? undefined}
      controls
      className="features screen notification voice-preview-audio"
    />
  );
};

export default ComposerVoicePreview;