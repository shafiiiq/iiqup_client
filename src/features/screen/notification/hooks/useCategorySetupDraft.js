import { useCallback, useEffect, useState } from 'react';
import { searchMentionableActors } from '../services/notification.reply.service';
import { pickFiles } from '../utils/notification.file.picker';

const PARTICIPANT_SEARCH_DELAY_MS = 250;

export const useCategorySetupDraft = (isVisible) => {
  const [step, setStep] = useState('details');
  const [name, setName] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [query, setQuery] = useState('');
  const [candidates, setCandidates] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (!isVisible || step !== 'participants') return undefined;
    let isCancelled = false;
    setIsSearching(true);
    const timerId = setTimeout(async () => {
      try {
        const foundCandidates = await searchMentionableActors(query.trim());
        if (!isCancelled) setCandidates(foundCandidates);
      } catch {
        if (!isCancelled) setCandidates([]);
      } finally {
        if (!isCancelled) setIsSearching(false);
      }
    }, PARTICIPANT_SEARCH_DELAY_MS);
    return () => {
      isCancelled = true;
      clearTimeout(timerId);
    };
  }, [isVisible, step, query]);

  const pickAvatar = useCallback(async () => {
    const [file] = await pickFiles({ accept: 'image/*' });
    if (file) setAvatarFile(file);
  }, []);

  const toggleParticipant = useCallback((candidate) => {
    setParticipants((previousParticipants) =>
      previousParticipants.some((participant) => participant.uniqueCode === candidate.uniqueCode)
        ? previousParticipants.filter((participant) => participant.uniqueCode !== candidate.uniqueCode)
        : [...previousParticipants, candidate]
    );
  }, []);

  const goToParticipants = useCallback(() => setStep('participants'), []);

  const goToDetails = useCallback(() => setStep('details'), []);

  const reset = useCallback(() => {
    setStep('details');
    setName('');
    setAvatarFile(null);
    setParticipants([]);
    setQuery('');
    setCandidates([]);
  }, []);

  return {
    step,
    name,
    setName,
    avatarFile,
    participants,
    selectedCodes: participants.map((participant) => participant.uniqueCode),
    query,
    setQuery,
    candidates,
    isSearching,
    pickAvatar,
    toggleParticipant,
    goToParticipants,
    goToDetails,
    reset,
  };
};