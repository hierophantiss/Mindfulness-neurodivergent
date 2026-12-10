import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useCallback,
  useRef,
} from 'react';
import { getAudioContext } from '../lib/sound';
import { SLEEP_FADE_SECONDS } from '../lib/sleepTimer';
import type { AmbientLayer, AudioConfig, NowPlaying } from '../data/types-breath';
import type { SynthNodes } from './audioGraph';
export type { AmbientLayer, AudioConfig, NowPlaying };
export { BREATH_WAVE_SECONDS } from '../data/types-breath';

// The sound graph (contexts/audioGraph.ts) loads the first time a sound plays,
// or ahead, when a page that plays one opens (loadAudioGraph).
type Graph = typeof import('./audioGraph');
let graph: Graph | null = null;
let graphLoading: Promise<Graph> | null = null;
export function loadAudioGraph(): Promise<Graph> {
  if (graph) return Promise.resolve(graph);
  graphLoading ??= import('./audioGraph').then((m) => (graph = m));
  graphLoading.catch(() => { graphLoading = null; });
  return graphLoading;
}

// The background sounds load on first use (they are a large piece).
type Layers = typeof import('../lib/ambientSynth').AMBIENT_LAYERS;
let layers: Layers | null = null;
let layersLoading: Promise<Layers> | null = null;
export function loadAmbientLayers(): Promise<Layers> {
  if (layers) return Promise.resolve(layers);
  layersLoading ??= import('../lib/ambientSynth').then((m) => (layers = m.AMBIENT_LAYERS));
  layersLoading.catch(() => { layersLoading = null; });
  return layersLoading;
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** The sounds that can play under (or instead of) a tone. */
export interface AudioContextProps {
  masterVolume: number;
  setMasterVolume: (vol: number) => void;
  isPlaying: boolean;
  /** The background sound playing now (Sanctuary or chapter), or null: none, or a practice's own. */
  nowPlaying: NowPlaying | null;
  volume: number;
  startAudio: (config: AudioConfig) => void;
  stopAudio: () => void;
  /** Lowers the sound to silence over `seconds`, then stops it (the end of a sleep timer). */
  fadeOutAudio: (seconds: number) => void;
  setGlobalVolume: (v: number) => void;
  updateArmPos: (armPos: number) => void;
  updatePhase: (idx: number, label: string) => void;
  /** Changes one layer's level while it plays, without starting it again. */
  setLayerLevel: (layer: AmbientLayer, level: number) => void;
  /** The Sanctuary's sleep timer: its length and when it ends (Date.now() time), or null. */
  sleepTimer: SleepTimer | null;
  /** Sets the timer (minutes from now) or clears it (null). The last half minute fades the sound out. */
  setSleepTimer: (minutes: number | null) => void;
}

export interface SleepTimer { minutes: number; endsAt: number }



// ---------------------------------------------------------------------------
// Context & Provider
// ---------------------------------------------------------------------------

const AudioCtx = createContext<AudioContextProps | undefined>(undefined);

export function AudioProvider({ children }: { children: ReactNode }) {
  const [isPlaying, setIsPlaying]         = useState(false);
  const [nowPlaying, setNowPlaying]       = useState<NowPlaying | null>(null);
  const [sleepTimer, setSleepTimerState]  = useState<SleepTimer | null>(null);
  // What plays now, for the timer to read without waiting for a render.
  const playingRef = useRef<{ on: boolean; what: NowPlaying | null }>({ on: false, what: null });
  const [masterVolume, _setMasterVolume]  = useState(1.0);
  const [volume, _setVolume]              = useState(1.0);

  // Refs so callbacks always read live values without stale closures
  const masterVolumeRef = useRef(1.0);
  const globalVolumeRef = useRef(1.0);

  const webAudioCtxRef = useRef<globalThis.AudioContext | null>(null);
  const nodesRef       = useRef<SynthNodes>({
    stoppers: [],
    sessionId: 0,
  });

  // ---- Volume setters ----
  const setMasterVolume = useCallback((v: number) => {
    masterVolumeRef.current = v;
    _setMasterVolume(v);
  }, []);

  const setGlobalVolume = useCallback((v: number) => {
    globalVolumeRef.current = v;
    _setVolume(v);
    const n = nodesRef.current;
    if (n.masterGain && webAudioCtxRef.current) {
      const t = 0.5 * v * masterVolumeRef.current;
      n.masterGain.gain.setTargetAtTime(t, webAudioCtxRef.current.currentTime, 0.1);
    }
  }, []);

  const setLayerLevel = useCallback((layer: AmbientLayer, level: number) => {
    const g = nodesRef.current.layerGains?.get(layer);
    const ctx = webAudioCtxRef.current;
    if (g && ctx) g.gain.setTargetAtTime(Math.max(0, Math.min(1, level)), ctx.currentTime, 0.08);
  }, []);

  // ---- AudioContext init ----
  const getCtx = (): globalThis.AudioContext => {
    // The app's one audio engine, shared with the bells (lib/sound.ts).
    if (!webAudioCtxRef.current) webAudioCtxRef.current = getAudioContext();
    else if (webAudioCtxRef.current.state === 'suspended') webAudioCtxRef.current.resume().catch(() => {});
    if (!webAudioCtxRef.current) throw new Error('Web Audio is not available');
    return webAudioCtxRef.current;
  };

  // ---- Hard-stop all nodes ----
  const hardStop = useCallback(() => {
    const n = nodesRef.current;
    n.stoppers.forEach(s => s());
    n.stoppers    = [];
    n.layerGains  = undefined;
    if (n.breathGain) {
      try { n.breathGain.disconnect(); } catch (e) {}
    }
    if (n.masterGain) {
      try { n.masterGain.disconnect(); } catch (e) {}
    }
    if (n.compressor) {
      try { n.compressor.disconnect(); } catch (e) {}
    }
    if (n.vocalGain) {
      try { n.vocalGain.disconnect(); } catch (e) {}
    }
    if (n.vocalLowpass) {
      try { n.vocalLowpass.disconnect(); } catch (e) {}
    }
    if (n.formantF1) {
      try { n.formantF1.disconnect(); } catch (e) {}
    }
    if (n.formantF2) {
      try { n.formantF2.disconnect(); } catch (e) {}
    }
    if (n.formantF3) {
      try { n.formantF3.disconnect(); } catch (e) {}
    }
    if (n.vOsc1Gain) { try { n.vOsc1Gain.disconnect(); } catch(e) {} }
    if (n.vOsc2Gain) { try { n.vOsc2Gain.disconnect(); } catch(e) {} }
    if (n.vOsc3Gain) { try { n.vOsc3Gain.disconnect(); } catch(e) {} }
    if (n.subGain) { try { n.subGain.disconnect(); } catch(e) {} }
    n.breathGain  = undefined;
    n.masterGain  = undefined;
    n.compressor  = undefined;
    n.vocalGain   = undefined;
    n.vocalLowpass = undefined;
    n.formantF1   = undefined;
    n.formantF2   = undefined;
    n.formantF3   = undefined;
    n.vOsc1Gain   = undefined;
    n.vOsc2Gain   = undefined;
    n.vOsc3Gain   = undefined;
    n.subGain     = undefined;
    n.currentConfig = undefined;
  }, []);

  // ---- startAudio ----
  const startAudio = useCallback((config: AudioConfig) => {
    const n = nodesRef.current;

    if (n.masterGain && webAudioCtxRef.current) {
      n.masterGain.gain.cancelScheduledValues(webAudioCtxRef.current.currentTime);
    }

    n.sessionId += 1;
    hardStop();
    n.currentConfig = config;

    // The sleep timer belongs to the Sanctuary's sound: changing sound inside the
    // Sanctuary keeps it (as before), anything else that starts ends it.
    const prev = playingRef.current;
    const stillSanctuary = config.nowPlaying?.source === 'sanctuary' && (!prev.on || prev.what?.source === 'sanctuary');
    if (!stillSanctuary) setSleepTimerState(null);
    playingRef.current = { on: true, what: config.nowPlaying ?? null };
    setIsPlaying(true);
    setNowPlaying(config.nowPlaying ?? null);

    let ctx: globalThis.AudioContext;
    try {
      ctx = getCtx();
    } catch (e) {
      console.error('[AudioProvider] startAudio failed:', e);
      return;
    }
    // The background sounds start loading now, beside the graph's piece if that is not there yet.
    if (config.ambientLayers?.length && !layers) loadAmbientLayers().catch(() => {});

    // At once if the graph's piece is loaded (it is, once a page that plays has
    // opened); otherwise as soon as it is, unless this session was stopped or
    // replaced meanwhile.
    const session = n.sessionId;
    const build = (g: Graph) => {
      if (n.sessionId !== session || !playingRef.current.on) return;
      try {
        g.buildSession(ctx, n, config, 0.5 * globalVolumeRef.current * masterVolumeRef.current, (breathGain) => {
          // KEY FIX: ambientGain connects to breathGain with a simple
          // stable value. Each layer handles its own fade-in internally.
          if (config.ambientLayers?.length) {
            const ambientGain = ctx.createGain();
            ambientGain.gain.setValueAtTime(0.5, ctx.currentTime); // stable, no conflict
            ambientGain.connect(breathGain);

            // Each layer through its own gain, so a mix can set and change them one by one.
            n.layerGains = new Map();
            const gains = n.layerGains;
            const wanted: Array<[AmbientLayer, GainNode]> = [];
            for (const layer of config.ambientLayers) {
              const lg = ctx.createGain();
              lg.gain.value = Math.max(0, Math.min(1, config.layerLevels?.[layer] ?? 1));
              lg.connect(ambientGain);
              gains.set(layer, lg);
              wanted.push([layer, lg]);
            }
            // Started now if the sounds are loaded, otherwise as soon as they are,
            // unless this session has been stopped or replaced meanwhile.
            const attach = (all: Layers) => {
              for (const [layer, lg] of wanted) {
                const fn = all[layer];
                if (fn && n.layerGains === gains) n.stoppers.push(fn(ctx, lg));
              }
            };
            if (layers) attach(layers);
            else loadAmbientLayers().then(attach).catch(() => {});
          }
        });
      } catch (e) {
        console.error('[AudioProvider] startAudio failed:', e);
      }
    };
    if (graph) build(graph);
    else loadAudioGraph().then(build).catch(() => {});
  }, [hardStop]);

  // ---- stopAudio ----
  const stopAudio = useCallback(() => {
    setIsPlaying(false);
    setNowPlaying(null);
    setSleepTimerState(null);
    playingRef.current = { on: false, what: null };

    const n       = nodesRef.current;
    const ctx     = webAudioCtxRef.current;
    const session = n.sessionId;

    if (n.masterGain && ctx) {
      n.masterGain.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
      setTimeout(() => {
        if (nodesRef.current.sessionId !== session) return;
        hardStop();
      }, 1600);
    } else {
      hardStop();
    }
  }, [hardStop]);

  // ---- updateArmPos ----
  const updateArmPos = useCallback((armPos: number) => {
    const n   = nodesRef.current;
    const ctx = webAudioCtxRef.current;
    if (!ctx) return;

    if (n.breathGain) {
      const target = 0.3 + armPos * 0.7;
      n.breathGain.gain.setTargetAtTime(target, ctx.currentTime, 0.1);
    }

    // The guided voice (only where the graph's piece built one).
    if (n.vocalLowpass && graph) graph.morphVoice(ctx, n, armPos);
  }, []);

  // ---- updatePhase ----
  const updatePhase = useCallback((idx: number, label: string) => {
    const n   = nodesRef.current;
    const ctx = webAudioCtxRef.current;
    if (!ctx) return;

    if (n.vocalGain) {
      if (idx === 2) {
        // Exhale / Humming phase is active - fade voice guide in nicely
        n.vocalGain.gain.cancelScheduledValues(ctx.currentTime);
        n.vocalGain.gain.setValueAtTime(n.vocalGain.gain.value, ctx.currentTime);
        n.vocalGain.gain.setTargetAtTime(0.85, ctx.currentTime, 0.6); // Very smooth slow attack exponent
      } else {
        // Other phases (Inhale / Hold) - fade voice guide out so user silent exhales or holds
        n.vocalGain.gain.cancelScheduledValues(ctx.currentTime);
        n.vocalGain.gain.setValueAtTime(n.vocalGain.gain.value, ctx.currentTime);
        n.vocalGain.gain.setTargetAtTime(0, ctx.currentTime, 0.4); // Smooth gentle decay
      }
    }
  }, []);

  // ---- fadeOutAudio ----
  const fadeOutAudio = useCallback((seconds: number) => {
    setIsPlaying(false);
    setNowPlaying(null);
    playingRef.current = { on: false, what: null };

    const n       = nodesRef.current;
    const ctx     = webAudioCtxRef.current;
    const session = n.sessionId;
    if (!n.masterGain || !ctx) { hardStop(); return; }

    const g = n.masterGain.gain;
    g.cancelScheduledValues(ctx.currentTime);
    g.setValueAtTime(g.value, ctx.currentTime);
    g.linearRampToValueAtTime(0, ctx.currentTime + seconds);
    setTimeout(() => {
      if (nodesRef.current.sessionId !== session) return;
      hardStop();
    }, seconds * 1000 + 200);
  }, [hardStop]);


  // ---- Sleep timer ----
  // Here, not in the Sanctuary, so it keeps running wherever the person goes.
  // The last half minute fades the sound out, then the timer ends. A sound
  // started again during the fade keeps playing; only the timer ends.
  const setSleepTimer = useCallback((minutes: number | null) => {
    setSleepTimerState(minutes === null ? null : { minutes, endsAt: Date.now() + minutes * 60_000 });
  }, []);

  React.useEffect(() => {
    if (!sleepTimer) return;
    const left = sleepTimer.endsAt - Date.now();
    const fade = setTimeout(() => {
      const secs = Math.max(1, Math.min(SLEEP_FADE_SECONDS, (sleepTimer.endsAt - Date.now()) / 1000));
      if (playingRef.current.on) fadeOutAudio(secs);
    }, Math.max(0, left - SLEEP_FADE_SECONDS * 1000));
    const end = setTimeout(() => setSleepTimerState(null), Math.max(0, left));
    return () => { clearTimeout(fade); clearTimeout(end); };
  }, [sleepTimer, fadeOutAudio]);

  // ---- Cleanup on unmount ----
  React.useEffect(() => {
    return () => {
      hardStop();
    };
  }, [hardStop]);

  return (
    <AudioCtx.Provider
      value={{
        masterVolume, setMasterVolume,
        isPlaying, nowPlaying, volume, startAudio, stopAudio, fadeOutAudio,
        setGlobalVolume, updateArmPos, updatePhase, setLayerLevel,
        sleepTimer, setSleepTimer,
      }}
    >
      {children}
    </AudioCtx.Provider>
  );
}

export function useAudioMixer(): AudioContextProps {
  const ctx = useContext(AudioCtx);
  if (!ctx) throw new Error('useAudioMixer must be used within AudioProvider');
  return ctx;
}
