import { useCallback, useEffect } from 'react';
import { loadAudioGraph, useAudioMixer } from '../contexts/AudioContext';

export type { AudioConfig } from '../data/types-breath';
import { AudioConfig } from '../data/types-breath';

export function useBinauralAudio(config?: AudioConfig) {
  const { startAudio, stopAudio, fadeOutAudio, isPlaying, nowPlaying, setGlobalVolume, updateArmPos, updatePhase, volume, setLayerLevel, sleepTimer, setSleepTimer } = useAudioMixer();

  // A page that plays a sound fetches the sound graph as it opens, so the
  // first tap on «play» starts the sound at once.
  useEffect(() => { loadAudioGraph().catch(() => {}); }, []);

  const start = useCallback((overrideConfig?: AudioConfig) => {
    startAudio(overrideConfig || config || { base: 110, beat: 6.3, pulse: 0.1 });
  }, [startAudio, config]);

  return {
    startAudio: start,
    stopAudio,
    fadeOutAudio,
    isPlaying,
    nowPlaying,
    setGlobalVolume,
    updateArmPos,
    updatePhase,
    volume,
    setLayerLevel,
    sleepTimer,
    setSleepTimer,
  };
}
