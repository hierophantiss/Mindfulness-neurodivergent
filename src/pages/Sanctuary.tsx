import { useAccessibility } from '../hooks/useAccessibility';
import PlaceNote from '../components/PlaceNote';
import { AudioEnabler } from '../components/AudioEnabler';
import { DarkVeil } from '../components/DarkVeil';
import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { motion } from 'motion/react';
import { Waves, Wind, CloudRain, CloudLightning, Flame, Droplets, MoonStar, Cat, SlidersHorizontal, Pencil, Moon, ChevronLeft, Volume2, Info, Play, ChevronRight, Headphones, AudioLines, AudioWaveform, Leaf, Feather, Sunrise, Focus, Timer } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import { useActivityTracker } from '../contexts/ActivityTrackerContext';
import { cn } from '../lib/utils';
import { useBinauralAudio } from '../hooks/useBinauralAudio';
import { BREATH_WAVE_SECONDS, type AmbientLayer } from '../contexts/AudioContext';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import MyMixEditor, { type MixSound } from '../components/MyMixEditor';
import { MIX_ID, MIX_MAX, readMix, saveMix, type MixPart } from '../lib/myMix';
import { useKeepAwake } from '../lib/keepAwake';

type Layer = AmbientLayer;
type Text = { el: string; en: string };

export interface SanctuaryTrack {
  id: string;
  /** nature: plays from the speaker · binaural: needs headphones */
  kind: 'nature' | 'binaural';
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  label: Text;
  subtitle: Text;
  /** Binaural: tone in the left ear; the right ear hears base + beat. */
  base?: number;
  beat?: number;
  /** A very slow swell of the tone, in Hz (0 = steady). */
  pulse?: number;
  layers: Layer[];
  /** Binaural: what plays under it as it comes, in words ("with waves"). */
  under?: Text;
}

export const sleepTracks: SanctuaryTrack[] = [
  // ── Nature and steady noise: no headphones needed ──
  { id: 'rain-ambient', kind: 'nature', icon: CloudRain, label: { el: 'Ήρεμη Βροχή', en: 'Calm Rain' }, subtitle: { el: 'Σκεπάζει τον θόρυβο γύρω', en: 'Covers the noise around you' }, layers: ['rain'] },
  { id: 'storm-ambient', kind: 'nature', icon: CloudLightning, label: { el: 'Βροχή με Μακρινή Βροντή', en: 'Rain with Distant Thunder' }, subtitle: { el: 'Η βροντή έρχεται αργά, χωρίς κρότο', en: 'The thunder comes slowly, never a crack' }, layers: ['storm'] },
  { id: 'ocean-ambient', kind: 'nature', icon: Waves, label: { el: 'Κύματα Ωκεανού', en: 'Ocean Waves' }, subtitle: { el: 'Αργά κύματα, για να ησυχάσεις', en: 'Slow waves, to settle' }, layers: ['ocean'] },
  { id: 'stream-ambient', kind: 'nature', icon: Droplets, label: { el: 'Ρυάκι', en: 'Stream' }, subtitle: { el: 'Νερό που κυλά πάνω σε πέτρες', en: 'Water running over stones' }, layers: ['stream'] },
  { id: 'wind-ambient', kind: 'nature', icon: Wind, label: { el: 'Αέρας Βουνού', en: 'Mountain Wind' }, subtitle: { el: 'Ανοιχτός χώρος, μακρινός άνεμος', en: 'Open space, a distant wind' }, layers: ['wind'] },
  { id: 'fire-ambient', kind: 'nature', icon: Flame, label: { el: 'Φωτιά', en: 'Fire' }, subtitle: { el: 'Τζάκι που τριζοβολά', en: 'A crackling hearth' }, layers: ['fire'] },
  { id: 'crickets-ambient', kind: 'nature', icon: MoonStar, label: { el: 'Γρύλοι τη Νύχτα', en: 'Crickets at Night' }, subtitle: { el: 'Ήσυχη καλοκαιρινή νύχτα', en: 'A quiet summer night' }, layers: ['crickets'] },
  { id: 'purr-ambient', kind: 'nature', icon: Cat, label: { el: 'Γουργουρητό Γάτας', en: 'A Cat Purring' }, subtitle: { el: 'Αργό, ζεστό, με την ανάσα της', en: 'Slow and warm, with her breath' }, layers: ['purr'] },
  { id: 'brown-noise', kind: 'nature', icon: AudioLines, label: { el: 'Καφέ Θόρυβος', en: 'Brown Noise' }, subtitle: { el: 'Βαθύ, σταθερό βουητό', en: 'A deep, steady hum' }, layers: ['brown'] },
  { id: 'pink-noise', kind: 'nature', icon: AudioWaveform, label: { el: 'Ροζ Θόρυβος', en: 'Pink Noise' }, subtitle: { el: 'Σταθερός ήχος για να μείνεις σε μια δουλειά', en: 'A steady sound to stay with a task' }, layers: ['pink'] },
  { id: 'breath-wave', kind: 'nature', icon: Leaf, label: { el: 'Κύμα Αναπνοής 5-5', en: 'Breathing Wave 5-5' }, subtitle: { el: 'Εισπνοή όσο έρχεται, εκπνοή όσο φεύγει', en: 'Breathe in as it comes, out as it goes' }, layers: ['breath'] },

  // ── Binaural: with headphones, named by use ──
  // (subtitle: the band; what plays under it is added from `under`, or from the person's choice)
  { id: 'sleep-delta', kind: 'binaural', icon: Moon, label: { el: 'Ύπνος', en: 'Sleep' }, subtitle: { el: 'Δέλτα 3 Hz', en: 'Delta 3 Hz' }, under: { el: 'κύματα', en: 'waves' }, base: 250, beat: 3, pulse: 0.05, layers: ['ocean'] },
  { id: 'relax-theta', kind: 'binaural', icon: Feather, label: { el: 'Χαλάρωση', en: 'Unwind' }, subtitle: { el: 'Θήτα 6 Hz', en: 'Theta 6 Hz' }, under: { el: 'ήχους φύσης', en: 'nature sounds' }, base: 180, beat: 6, pulse: 0.1, layers: ['ocean', 'wind'] },
  { id: 'alpha-calm', kind: 'binaural', icon: Sunrise, label: { el: 'Ήρεμη Εγρήγορση', en: 'Calm Alertness' }, subtitle: { el: 'Άλφα 10 Hz', en: 'Alpha 10 Hz' }, under: { el: 'άνεμο', en: 'wind' }, base: 200, beat: 10, pulse: 0, layers: ['wind'] },
  { id: 'focus-beta', kind: 'binaural', icon: Focus, label: { el: 'Εστίαση', en: 'Focus' }, subtitle: { el: 'Βήτα 14 Hz', en: 'Beta 14 Hz' }, under: { el: 'βροχή', en: 'rain' }, base: 200, beat: 14, pulse: 0, layers: ['rain'] },
];

/** Links saved before the sounds were renamed still open the nearest one. */
const OLD_IDS: Record<string, string> = {
  'sleep-963': 'sleep-delta',
  'delta-pure': 'sleep-delta',
  'theta-dream': 'relax-theta',
  'beta-pure': 'focus-beta',
  'focus-pure': 'focus-beta',
};
const resolveId = (id: string | null) => (id ? OLD_IDS[id] ?? id : null);

const MIX_NAME: Text = { el: 'Η μίξη μου', en: 'My mix' };

const TIMER_STEPS = [null, 10, 20, 30, 45, 60] as const;
const NATURE_PREF = 'sanctuary-binaural-nature';

/** Under a binaural tone: as it comes ("default"), nothing ("off"), or one of these. */
type Under = 'default' | 'off' | Layer;
const UNDER_CHOICES: Array<{ id: Under; label: Text; with?: Text }> = [
  { id: 'default', label: { el: 'Όπως είναι', en: 'As it is' } },
  { id: 'rain', label: { el: 'Βροχή', en: 'Rain' }, with: { el: 'βροχή', en: 'rain' } },
  { id: 'storm', label: { el: 'Βροντή', en: 'Thunder' }, with: { el: 'βροχή και βροντή', en: 'rain and thunder' } },
  { id: 'ocean', label: { el: 'Κύματα', en: 'Waves' }, with: { el: 'κύματα', en: 'waves' } },
  { id: 'stream', label: { el: 'Ρυάκι', en: 'Stream' }, with: { el: 'ρυάκι', en: 'a stream' } },
  { id: 'wind', label: { el: 'Άνεμος', en: 'Wind' }, with: { el: 'άνεμο', en: 'wind' } },
  { id: 'fire', label: { el: 'Φωτιά', en: 'Fire' }, with: { el: 'φωτιά', en: 'fire' } },
  { id: 'crickets', label: { el: 'Γρύλοι', en: 'Crickets' }, with: { el: 'γρύλους', en: 'crickets' } },
  { id: 'purr', label: { el: 'Γουργουρητό', en: 'Purring' }, with: { el: 'γουργουρητό', en: 'purring' } },
  { id: 'off', label: { el: 'Χωρίς', en: 'None' } },
];

// Older saves kept "on" or "off" (with or without the nature sound).
const readUnder = (): Under => {
  try {
    const v = localStorage.getItem(NATURE_PREF);
    if (!v || v === 'on') return 'default';
    return UNDER_CHOICES.some(c => c.id === v) ? (v as Under) : 'default';
  } catch { return 'default'; }
};

/** What a binaural track plays under its tone, for this choice. */
const layersUnder = (track: SanctuaryTrack, under: Under): Layer[] =>
  under === 'default' ? track.layers : under === 'off' ? [] : [under];

export default function Sanctuary() {
  const { reduceMotion } = useAccessibility();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { language } = useLanguage();
  const L = (t: Text) => (language === 'en' ? t.en : t.el);

  const { startAudio, stopAudio, isPlaying, nowPlaying, volume: mixerVolume, setGlobalVolume, setLayerLevel, sleepTimer, setSleepTimer } = useBinauralAudio();

  // Back in the Sanctuary while one of its sounds still plays (it goes on
  // through the app): that sound shows as playing, as it was left, not
  // started again.
  const [playingOnArrival] = useState(() =>
    !searchParams.get('track') && isPlaying && nowPlaying?.source === 'sanctuary' ? nowPlaying.trackId ?? null : null);
  const [activeSound, setActiveSound] = useState<string | null>(() => resolveId(searchParams.get('track')) ?? playingOnArrival);
  const [volume, setVolume] = useState(() => (playingOnArrival ? mixerVolume : 0.6));
  const [under, setUnder] = useState<Under>(readUnder);
  const [showInfo, setShowInfo] = useState(false);
  const [isDimmed, setIsDimmed] = useState(false);
  // When the light comes back, the keyboard is where it was: on «Σκοτάδι».
  const darkButtonRef = useRef<HTMLButtonElement>(null);
  const wasDimmedRef = useRef(false);
  useEffect(() => {
    if (wasDimmedRef.current && !isDimmed) darkButtonRef.current?.focus({ preventScroll: true });
    wasDimmedRef.current = isDimmed;
  }, [isDimmed]);
  // The sleep timer runs in the sound engine, so it goes on outside the
  // Sanctuary; here it shows its time to the second.
  const timer = sleepTimer?.minutes ?? null;
  const [now, setNow] = useState(() => Date.now());
  const timeLeft = sleepTimer ? Math.max(0, Math.ceil((sleepTimer.endsAt - now) / 1000)) : null;
  const [breathT, setBreathT] = useState(0);
  const { logActivity } = useActivityTracker();
  const sessionStartTimeRef = useRef<number | null>(null);
  const startedAtRef = useRef(0);


  // ── Time spent, for the activity log ──
  useEffect(() => {
    const live = isPlaying && activeSound;
    if (live) {
      if (!sessionStartTimeRef.current) sessionStartTimeRef.current = Date.now();
    } else if (sessionStartTimeRef.current) {
      const durationSeconds = Math.floor((Date.now() - sessionStartTimeRef.current) / 1000);
      if (durationSeconds > 10) {
        logActivity({ category: 'sanctuary', itemId: activeSound || undefined, durationSeconds, axis: 'space' });
      }
      sessionStartTimeRef.current = null;
    }
  }, [isPlaying, activeSound, logActivity]);

  useEffect(() => {
    return () => {
      if (sessionStartTimeRef.current) {
        const durationSeconds = Math.floor((Date.now() - sessionStartTimeRef.current) / 1000);
        if (durationSeconds > 10) logActivity({ category: 'sanctuary', itemId: 'unmount', durationSeconds, axis: 'space' });
      }
    };
  }, [logActivity]);

  // ── My mix: up to three nature sounds together, each at its own level ──
  const [mix, setMix] = useState<MixPart[]>(readMix);
  const [editingMix, setEditingMix] = useState(false);
  const mixSounds: MixSound[] = useMemo(() => sleepTracks
    .filter(t => t.kind === 'nature' && t.layers.length === 1)
    .map(t => ({ layer: t.layers[0], label: t.label, icon: t.icon })), []);
  const mixNames = (m: MixPart[]) => m.map(p => { const s = mixSounds.find(x => x.layer === p.layer); return s ? L(s.label) : p.layer; }).join(', ');
  const mixTrack: SanctuaryTrack = {
    id: MIX_ID, kind: 'nature', icon: SlidersHorizontal,
    label: MIX_NAME,
    subtitle: { el: mixNames(mix), en: mixNames(mix) },
    layers: mix.map(p => p.layer),
  };
  /** Every sound that can play, the mix first once there is one. */
  const tracks = mix.length ? [mixTrack, ...sleepTracks] : sleepTracks;

  const activeTrackDef = tracks.find(t => t.id === activeSound);
  const isBreathWave = activeTrackDef?.id === 'breath-wave';
  // The screen stays on only while the breathing wave guides the breath on
  // screen. The sounds (and the sleep timer) go on with the screen off, and
  // «Σκοτάδι» is there to rest the eyes, so neither keeps it on (lib/keepAwake).
  useKeepAwake(isPlaying && isBreathWave && !isDimmed);

  useEffect(() => {
    setGlobalVolume(volume);
  }, [volume, setGlobalVolume]);

  const play = useCallback((id: string, choice: Under = under, mixNow: MixPart[] = mix) => {
    const isMix = id === MIX_ID;
    const track = isMix ? undefined : sleepTracks.find(t => t.id === id);
    if (isMix ? !mixNow.length : !track) return;
    setActiveSound(id);
    const next = new URLSearchParams(searchParams);
    next.set('track', id);
    setSearchParams(next, { replace: true });
    startedAtRef.current = performance.now() + 50;
    // It plays on through the app; the "now playing" control names it and stops it.
    const playing = { source: 'sanctuary' as const, trackId: id, name: isMix || !track ? MIX_NAME : track.label };
    if (isMix || !track) {
      startAudio({
        base: 0, beat: 0, disableSynth: true,
        ambientLayers: mixNow.map(p => p.layer),
        layerLevels: Object.fromEntries(mixNow.map(p => [p.layer, p.level])),
        nowPlaying: playing,
      });
    } else if (track.kind === 'nature') {
      startAudio({ base: 0, beat: 0, disableSynth: true, ambientLayers: track.layers, nowPlaying: playing });
    } else {
      startAudio({
        base: track.base!, beat: track.beat!, pulse: track.pulse ?? 0,
        disableSynth: false, ambientLayers: layersUnder(track, choice),
        nowPlaying: playing,
      });
    }
  }, [searchParams, setSearchParams, startAudio, under, mix]);

  // Editing the mix: heard at once. Adding or taking out a sound starts the
  // mix again with the new set; a level changes in place.
  const mixPlaying = activeSound === MIX_ID && isPlaying;
  const toggleMixSound = (layer: MixPart['layer']) => {
    const has = mix.some(p => p.layer === layer);
    if (!has && mix.length >= MIX_MAX) return;
    const next = has ? mix.filter(p => p.layer !== layer) : [...mix, { layer, level: 0.7 }];
    setMix(next);
    saveMix(next);
    if (next.length) play(MIX_ID, under, next);
    else if (activeSound === MIX_ID) clear();
  };
  const setMixLevel = (layer: MixPart['layer'], level: number) => {
    const next = mix.map(p => (p.layer === layer ? { ...p, level } : p));
    setMix(next);
    saveMix(next);
    if (mixPlaying) setLayerLevel(layer, level);
  };

  /** A track's line: for a binaural, its band and what plays under it now. */
  const subtitleOf = (track: SanctuaryTrack) => {
    if (track.kind !== 'binaural') return L(track.subtitle);
    const c = UNDER_CHOICES.find(x => x.id === under);
    const what = under === 'default' ? track.under : c?.with;
    if (under === 'off') return `${L(track.subtitle)} · ${language === 'el' ? 'χωρίς ήχο από κάτω' : 'nothing under it'}`;
    return what ? `${L(track.subtitle)} · ${language === 'el' ? 'με' : 'with'} ${L(what)}` : L(track.subtitle);
  };

  const clear = () => {
    stopAudio();
    setActiveSound(null);
    const next = new URLSearchParams(searchParams);
    next.delete('track');
    setSearchParams(next, { replace: true });
  };

  // A link with ?track= starts that sound (the one still playing goes on as it is).
  useEffect(() => {
    if (activeSound && activeSound !== playingOnArrival) play(activeSound);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Timer: counts down here; the engine fades the last half minute out ──
  // In the dark the page is hidden under the veil: it stops counting (the
  // veil shows the minutes, once a minute) and catches up when the light comes back.
  useEffect(() => {
    if (!sleepTimer || isDimmed) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [sleepTimer, isDimmed]);
  // At its end, with nothing playing (started again during the fade: it keeps
  // playing, only the timer ends), the sound is no longer the chosen one.
  const lastTimerRef = useRef(sleepTimer);
  useEffect(() => {
    const was = lastTimerRef.current;
    lastTimerRef.current = sleepTimer;
    if (was && !sleepTimer && Date.now() >= was.endsAt - 1000 && !isPlaying) setActiveSound(null);
  }, [sleepTimer, isPlaying]);

  // ── Breathing wave: follow the sound's 10-second cycle ──
  // (Not in the dark: the page is hidden under the veil, so it is not redrawn
  // ten times a second for nobody; it catches up when the light comes back.)
  useEffect(() => {
    if (!isBreathWave || !isPlaying || isDimmed) return;
    const id = setInterval(() => setBreathT(((performance.now() - startedAtRef.current) / 1000) % BREATH_WAVE_SECONDS), 100);
    return () => clearInterval(id);
  }, [isBreathWave, isPlaying, isDimmed]);

  const onCard = (id: string) => {
    if (activeSound === id && isPlaying) clear();
    else play(id);
  };

  const onMain = () => {
    if (isPlaying) stopAudio();
    else play(activeTrackDef ? activeTrackDef.id : tracks[0].id);
  };

  const step = (dir: 1 | -1) => {
    // Before any sound is chosen, the arrows start one: the first, or the last.
    if (!activeTrackDef) { play(tracks[dir === 1 ? 0 : tracks.length - 1].id); return; }
    const i = tracks.findIndex(t => t.id === activeTrackDef.id);
    play(tracks[(i + dir + tracks.length) % tracks.length].id);
  };

  // Keyboard: Space plays or pauses, the arrows change the sound.
  useKeyboardShortcuts({ ' ': onMain, ArrowRight: () => step(1), ArrowLeft: () => step(-1) });

  const cycleTimer = () => {
    const i = TIMER_STEPS.indexOf(timer as (typeof TIMER_STEPS)[number]);
    const next = TIMER_STEPS[(i + 1) % TIMER_STEPS.length];
    setSleepTimer(next);
  };

  const chooseUnder = (next: Under) => {
    setUnder(next);
    try { localStorage.setItem(NATURE_PREF, next); } catch { /* not stored */ }
    if (activeTrackDef?.kind === 'binaural' && isPlaying) play(activeTrackDef.id, next);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Breathing wave: 0 → 5 s in, 5 → 10 s out.
  const inhaling = breathT < BREATH_WAVE_SECONDS / 2;
  const breathScale = isBreathWave && isPlaying && !reduceMotion
    ? 1 + 0.16 * (1 - Math.cos((2 * Math.PI * breathT) / BREATH_WAVE_SECONDS)) / 2
    : 1;

  const groups: { kind: SanctuaryTrack['kind']; title: Text; note: Text }[] = [
    {
      kind: 'nature',
      title: { el: 'Ήχοι φύσης', en: 'Nature sounds' },
      note: { el: 'Παίζουν και από το ηχείο του κινητού.', en: 'These play from the phone speaker too.' },
    },
    {
      kind: 'binaural',
      title: { el: 'Binaural · με ακουστικά', en: 'Binaural · with headphones' },
      note: {
        el: 'Κάθε αυτί ακούει λίγο διαφορετικό τόνο και ο παλμός σχηματίζεται ανάμεσά τους· γι’ αυτό θέλουν ακουστικά. Άκου λίγη ώρα πριν από αυτό που θα κάνεις.',
        en: 'Each ear hears a slightly different tone and the beat forms between them, so they need headphones. Listen for a while before what you are about to do.',
      },
    },
  ];

  const research: Text[] = [
    {
      el: 'Binaural: μια μετα-ανάλυση 22 μελετών βρήκε μέτρια επίδραση στο άγχος, στην προσοχή και στην αίσθηση του πόνου, καλύτερη όταν ακούς πριν από αυτό που θα κάνεις και για αρκετή ώρα (Garcia-Argibay et al., 2019).',
      en: 'Binaural: a meta-analysis of 22 studies found a medium effect on anxiety, attention and pain perception, better when you listen before what you are about to do and for a while (Garcia-Argibay et al., 2019).',
    },
    {
      el: 'Αν ο εγκέφαλος «συντονίζεται» στον παλμό δεν έχει δειχτεί: από 14 μελέτες, 5 βρήκαν συντονισμό και 8 όχι (Ingendoh et al., 2023). Γι’ αυτό οι ήχοι εδώ έχουν όνομα χρήσης, όχι κατάστασης του εγκεφάλου.',
      en: 'Whether the brain "entrains" to the beat has not been shown: of 14 studies, 5 found entrainment and 8 did not (Ingendoh et al., 2023). That is why the sounds here are named by use, not by brain state.',
    },
    {
      el: 'Ύπνος: σε μια μικρή μελέτη μίας νύχτας, δέλτα 3 Hz αύξησε τον βαθύ ύπνο (Jirakittayakorn & Wongsawat, 2018). Ο «Ύπνος» εδώ έχει τις ίδιες ρυθμίσεις.',
      en: 'Sleep: in a small one-night study, a 3 Hz delta beat increased deep sleep (Jirakittayakorn & Wongsawat, 2018). "Sleep" here uses the same settings.',
    },
    {
      el: 'Θόρυβος: ο ροζ και ο λευκός θόρυβος βοήθησαν λίγο σε δοκιμασίες προσοχής παιδιά και νέους με ΔΕΠΥ, ενώ όσους δεν έχουν ΔΕΠΥ τους δυσκόλεψαν λίγο (Nigg et al., 2024). Για τον καφέ θόρυβο δεν υπάρχουν ακόμα μελέτες.',
      en: 'Noise: pink and white noise helped children and young people with ADHD a little on attention tasks, while it made them slightly harder for those without ADHD (Nigg et al., 2024). There are no studies of brown noise yet.',
    },
    {
      el: 'Κράτα την ένταση του ήχου χαμηλά. Αν ένας ήχος σε ενοχλεί, κλείσ’ τον· δεν τον χρειάζεσαι για να ασκηθείς.',
      en: 'Keep the volume low. If a sound bothers you, turn it off; you do not need it to practise.',
    },
  ];

  return (
    <>
      <AudioEnabler />
      <div className="relative min-h-screen w-full bg-transparent overflow-y-auto flex flex-col pt-16 custom-scrollbar pb-32">

      {/* Dark: over the whole screen (the bottom bar and the cat too), with a faint hint and what plays. */}
      {isDimmed && (
        <DarkVeil
          el={language !== 'en'}
          reduceMotion={reduceMotion}
          playing={isPlaying ? (nowPlaying ? L(nowPlaying.name) : activeTrackDef ? L(activeTrackDef.label) : null) : null}
          endsAt={sleepTimer?.endsAt ?? null}
          onWake={() => setIsDimmed(false)}
        />
      )}

      {/* In the dark the page itself is not shown (only the veil's own faint words): nothing lit, nothing out of date. */}
      <div className={cn("relative z-10 w-full max-w-2xl mx-auto px-5 py-6 flex-1 flex flex-col", isDimmed ? "invisible" : "desk:max-w-[1040px]")}>
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => {
              if (window.history.length > 2) navigate(-1);
              else navigate('/');
            }}
            aria-label={language === 'el' ? 'Πίσω' : 'Back'}
            className="w-11 h-11 flex items-center justify-center rounded-full bg-white/[0.04] border border-white/[0.1] text-ink/70 hover:text-ink transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="flex-1 flex justify-center flex-col items-center">
            <h1 className="font-display text-[26px] text-ink/90 leading-none">
              {language === 'el' ? 'Το Καταφύγιο' : 'The Sanctuary'}
            </h1>
            <p className="text-[13px] font-medium text-[#4a9eca] mt-1.5">
              {language === 'el' ? 'Χώρος ανάπαυσης' : 'Space of rest'}
            </p>
          </div>
          <button
            ref={darkButtonRef}
            onClick={() => setIsDimmed(!isDimmed)}
            aria-label={language === 'el' ? 'Σκοτάδι: σκοτείνιασμα οθόνης' : 'Dark: dim the screen'}
            aria-pressed={isDimmed}
            className="flex flex-col items-center gap-1 min-w-[48px] text-ink/75"
          >
            <span className={cn(
              "w-11 h-11 flex items-center justify-center rounded-full border transition-all duration-300",
              isDimmed
                ? "bg-[var(--tint-lav-bg)] border-[var(--tint-lav-line)] text-[var(--tint-lav-ink)]"
                : "bg-ink/5 border-ink/10 text-ink/70"
            )}>
              <Moon size={20} aria-hidden="true" />
            </span>
            <span aria-hidden="true" className="text-[11px] leading-none">{language === 'el' ? 'Σκοτάδι' : 'Dark'}</span>
          </button>
        </div>

        {/* The first time here (someone new): one line from the cat on what this place is. */}
        <PlaceNote className="-mt-3 mb-6 desk:max-w-[640px] desk:mx-auto desk:w-full" />

        {/* On a computer the sound that plays stays on the left and the sounds to choose from are on the right; on a phone, one under the other as before. */}
        <div className={cn("flex flex-col", !isDimmed ? "desk:grid desk:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] desk:gap-12 desk:items-start" : "flex-1")}>
        <div className={cn("flex flex-col", !isDimmed ? "desk:sticky desk:top-2" : "flex-1")}>
        {/* Player */}
        {(
          <div className={cn("flex flex-col items-center justify-center relative", activeSound ? "flex-1 py-6" : "pt-1")}>
            {/* Before a sound is chosen there is nothing to show in the circle: the sounds come up instead. */}
            <div className={cn("relative w-56 h-56 desk:w-72 desk:h-72 items-center justify-center mb-8", activeSound ? "flex" : "hidden")}>
              {isBreathWave ? (
                <div
                  className="absolute inset-0 rounded-full bg-teal-500/10 border border-teal-500/30 flex items-center justify-center"
                  style={{ transform: `scale(${breathScale})`, transition: 'transform 120ms linear' }}
                >
                  {isPlaying && (
                    <span className="text-[15px] font-light text-teal-200/90" aria-live="polite">
                      {inhaling ? (language === 'el' ? 'Εισπνοή' : 'Breathe in') : (language === 'el' ? 'Εκπνοή' : 'Breathe out')}
                    </span>
                  )}
                </div>
              ) : (
                <motion.div
                  animate={{
                    scale: isPlaying ? [1, 1.1, 1] : 1,
                    opacity: isPlaying ? [0.4, 0.7, 0.4] : 0.2
                  }}
                  transition={reduceMotion ? { duration: 0.01 } : { duration: 6, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute inset-0 rounded-full bg-teal-500/10 border border-teal-500/30"
                />
              )}
              <div className="absolute inset-0 rounded-full border border-teal-500/10 pointer-events-none" />
            </div>

            <div className="flex flex-col items-center gap-2 mb-8 text-center px-4">
              <h2 className="text-[22px] font-light text-ink/90">
                {activeTrackDef ? L(activeTrackDef.label) : (language === 'el' ? 'Διάλεξε έναν ήχο' : 'Choose a sound')}
              </h2>
              <p className="text-[12px] text-[#4a9eca]">
                {activeTrackDef ? subtitleOf(activeTrackDef) : ''}
              </p>
              {activeTrackDef?.kind === 'binaural' && (
                <p className="flex items-center gap-1.5 text-[12px] text-ink/70">
                  <Headphones size={12} aria-hidden="true" />
                  {language === 'el' ? 'Με ακουστικά' : 'With headphones'}
                </p>
              )}
            </div>

            <div className="flex items-center gap-6 mb-8">
              <button
                onClick={() => step(-1)}
                aria-label={language === 'el' ? 'Προηγούμενος ήχος' : 'Previous sound'}
                className={cn("w-12 h-12 flex items-center justify-center rounded-full bg-white/[0.04] border border-white/10 text-ink/70 hover:text-ink transition-colors")}
              >
                <ChevronLeft size={20} />
              </button>

              <button
                onClick={onMain}
                aria-label={isPlaying ? (language === 'el' ? 'Παύση' : 'Pause') : `${language === 'el' ? 'Αναπαραγωγή' : 'Play'}: ${L((activeTrackDef ?? tracks[0]).label)}`}
                className="w-16 h-16 flex items-center justify-center rounded-full bg-teal-500/20 border border-teal-500/40 text-teal-300 hover:bg-teal-500/30 transition-colors"
              >
                {isPlaying ? <span className="flex gap-1.5"><span className="w-1.5 h-4 bg-current rounded-full" /><span className="w-1.5 h-4 bg-current rounded-full" /></span> : <Play size={24} className="ml-1" fill="currentColor" />}
              </button>

              <button
                onClick={() => step(1)}
                aria-label={language === 'el' ? 'Επόμενος ήχος' : 'Next sound'}
                className={cn("w-12 h-12 flex items-center justify-center rounded-full bg-white/[0.04] border border-white/10 text-ink/70 hover:text-ink transition-colors")}
              >
                <ChevronRight size={20} />
              </button>
            </div>

            {/* Before a sound is chosen, ▶ says which one it plays. */}
            {!activeTrackDef && (
              <p className="-mt-5 mb-6 text-[13px] text-ink/75" data-testid="sanctuary-next">
                {language === 'el' ? 'Με το ▶ παίζει: ' : 'With ▶ plays: '}{L(tracks[0].label)}
              </p>
            )}

            <button
              onClick={cycleTimer}
              aria-label={language === 'el' ? 'Χρονοδιακόπτης: πάτα για να αλλάξεις τη διάρκεια' : 'Timer: tap to change the length'}
              className={cn(
                "px-4 min-h-[44px] rounded-full border flex items-center justify-center gap-2 text-[12px] font-medium transition-colors",
                timer !== null ? "bg-teal-500/10 border-teal-500/30 text-teal-200" : "bg-white/[0.05] border-white/[0.08] text-ink/70 hover:bg-white/[0.1]"
              )}
            >
              <Timer size={14} aria-hidden="true" />
              {timer === null
                ? (language === 'el' ? 'Χρονοδιακόπτης' : 'Timer')
                : `${timer}′ · ${formatTime(Math.max(0, timeLeft ?? 0))}`}
            </button>
            {timer !== null && (
              <p className="mt-2 text-[12px] text-ink/70">
                {language === 'el' ? 'Στο τέλος ο ήχος σβήνει σιγά σιγά.' : 'At the end the sound fades out slowly.'}
              </p>
            )}
          </div>
        )}

        {/* Volume and nature */}
        {activeSound && !isDimmed && (
          <div className="card-relief flex flex-col gap-4 px-6 py-5 rounded-[2rem] mb-8 relative overflow-hidden">
            <div className="flex items-center gap-4 relative z-10">
              <Volume2 size={20} className="text-ink/70" aria-hidden="true" />
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                aria-label={language === 'el' ? 'Ένταση ήχου' : 'Volume'}
                className="flex-1 accent-teal-500 h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer"
              />
            </div>
            {/* Under the tone: as it comes, one of the nature sounds, or nothing. */}
            {activeTrackDef?.kind === 'binaural' && (
              <div className="flex flex-col gap-2">
                <span id="under-label" className="text-[13px] text-ink/70">{language === 'el' ? 'Από κάτω' : 'Under it'}</span>
                <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-labelledby="under-label">
                  {UNDER_CHOICES.map(c => (
                    <button
                      key={c.id}
                      type="button"
                      role="radio"
                      aria-checked={under === c.id}
                      onClick={() => chooseUnder(c.id)}
                      className={cn(
                        "min-h-[44px] px-3.5 rounded-full border text-[13px] transition-colors",
                        under === c.id ? "bg-teal-500/15 border-teal-500/40 text-ink" : "bg-white/[0.04] border-white/[0.1] text-ink/75 hover:text-ink"
                      )}
                    >
                      {L(c.label)}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        </div>
        <div className="min-w-0">
        {/* Sound cards */}
        {!isDimmed && (
          <div className="flex flex-col gap-10 pb-24">
            {/* My mix: first, so the sound you made for yourself is one tap away. */}
            <section aria-labelledby="mix-title" className="flex flex-col gap-3">
              <div className="pl-2 pr-1">
                <h3 id="mix-title" className="flex items-center gap-2 text-[13px] font-medium text-[#4a9eca]">
                  <SlidersHorizontal size={13} aria-hidden="true" />
                  {language === 'el' ? 'Η μίξη μου' : 'My mix'}
                </h3>
                <p className="mt-1.5 text-[12px] leading-relaxed text-ink/70">
                  {language === 'el'
                    ? `Έως ${MIX_MAX} ήχοι φύσης μαζί, ο καθένας με την έντασή του. Μένει μόνο σε αυτή τη συσκευή.`
                    : `Up to ${MIX_MAX} nature sounds together, each at its own level. Kept only on this device.`}
                </p>
              </div>
              {mix.length > 0 ? (
                <div className={cn(
                  "flex items-stretch rounded-[1.5rem] border transition-all duration-300 overflow-hidden",
                  mixPlaying ? "bg-[#1a3832]/60 border-teal-500/30" : "bg-white/[0.03] border-white/[0.08]"
                )}>
                  <button
                    type="button"
                    onClick={() => onCard(MIX_ID)}
                    aria-pressed={mixPlaying}
                    className="flex-1 min-w-0 flex items-center gap-4 p-4 text-left active:scale-[0.98] transition-transform"
                  >
                    <span className={cn("w-12 h-12 flex items-center justify-center rounded-2xl flex-shrink-0", mixPlaying ? "bg-teal-500/20 text-teal-400" : "bg-white/[0.05] text-ink/70")}>
                      <SlidersHorizontal size={24} strokeWidth={1.5} />
                    </span>
                    <span className="flex flex-col min-w-0">
                      <span className="text-[17px] leading-tight mb-1 text-ink/90">{language === 'el' ? 'Η μίξη μου' : 'My mix'}</span>
                      <span className="text-[12px] text-ink/70">{mixNames(mix)}</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingMix(v => !v)}
                    aria-expanded={editingMix}
                    className="shrink-0 min-w-[64px] flex flex-col items-center justify-center gap-1 px-3 border-l border-white/[0.08] text-[12px] text-ink/75 hover:text-ink hover:bg-white/[0.04] transition-colors"
                  >
                    <Pencil size={16} aria-hidden="true" />
                    {language === 'el' ? 'Άλλαξε' : 'Change'}
                  </button>
                </div>
              ) : !editingMix ? (
                <button
                  type="button"
                  onClick={() => setEditingMix(true)}
                  aria-expanded={false}
                  className="flex items-center gap-4 p-4 rounded-[1.5rem] border border-dashed border-white/[0.16] bg-white/[0.02] text-left hover:bg-white/[0.05] transition-colors active:scale-[0.98]"
                >
                  <span className="w-12 h-12 flex items-center justify-center rounded-2xl flex-shrink-0 bg-white/[0.05] text-ink/70">
                    <SlidersHorizontal size={24} strokeWidth={1.5} />
                  </span>
                  <span className="flex flex-col min-w-0">
                    <span className="text-[17px] leading-tight mb-1 text-ink/90">{language === 'el' ? 'Φτιάξε τη μίξη σου' : 'Make your mix'}</span>
                    <span className="text-[12px] text-ink/70">{language === 'el' ? 'Π.χ. βροχή δυνατά και φωτιά χαμηλά' : 'E.g. rain up and fire low'}</span>
                  </span>
                </button>
              ) : null}
              {editingMix && (
                <MyMixEditor
                  lang={language === 'en' ? 'en' : 'el'}
                  mix={mix}
                  sounds={mixSounds}
                  onToggle={toggleMixSound}
                  onLevel={setMixLevel}
                  onDone={() => setEditingMix(false)}
                />
              )}
            </section>

            {groups.map(group => (
              <div key={group.kind} className="flex flex-col gap-3">
                <div className="pl-2 pr-1">
                  <h3 className="flex items-center gap-2 text-[13px] font-medium text-[#4a9eca]">
                    {group.kind === 'binaural' && <Headphones size={13} aria-hidden="true" />}
                    {L(group.title)}
                  </h3>
                  <p className="mt-1.5 text-[12px] leading-relaxed text-ink/70">{L(group.note)}</p>
                  {group.kind === 'binaural' && (
                    <button
                      onClick={() => setShowInfo(v => !v)}
                      aria-expanded={showInfo}
                      className="hit-44 mt-2 flex items-center gap-1.5 text-[12px] text-teal-300/80 hover:text-teal-200 transition-colors"
                    >
                      <Info size={13} aria-hidden="true" />
                      {language === 'el' ? 'Τι λέει η έρευνα' : 'What research says'}
                    </button>
                  )}
                  {group.kind === 'binaural' && showInfo && (
                    <div className="mt-3 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex flex-col gap-2.5">
                      {research.map((r, i) => (
                        <p key={i} className="text-[12.5px] leading-relaxed text-ink/65">{L(r)}</p>
                      ))}
                      <button
                        onClick={() => navigate('/methodology')}
                        className="self-start mt-1 text-[12px] text-teal-300/90 underline underline-offset-2"
                      >
                        {language === 'el' ? 'Οι μελέτες στην Επιστημονική Βάση' : 'The studies in the Research Basis'}
                      </button>
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-3">
                  {sleepTracks.filter(s => s.kind === group.kind).map((sound) => {
                    const active = activeSound === sound.id;
                    return (
                      <button
                        key={sound.id}
                        onClick={() => onCard(sound.id)}
                        aria-pressed={active && isPlaying}
                        className={cn(
                          "flex justify-between items-center p-4 rounded-[1.5rem] border transition-all duration-300 active:scale-[0.98] text-left overflow-hidden relative group",
                          active
                            ? "bg-[#1a3832]/60 border-teal-500/30"
                            : "bg-white/[0.03] border-white/[0.08] hover:border-white/20 hover:bg-white/[0.06]"
                        )}
                      >
                        <div className="flex items-center gap-4 relative z-10 w-full">
                          <div className={cn(
                            "w-12 h-12 flex items-center justify-center rounded-2xl flex-shrink-0 transition-colors",
                            active ? "bg-teal-500/20 text-teal-400" : "bg-white/[0.05] text-ink/70 group-hover:text-ink/70"
                          )}>
                            <sound.icon size={24} strokeWidth={1.5} />
                          </div>
                          <div className="flex flex-col">
                            <span className={cn(
                              "text-[17px] font-light leading-tight mb-1",
                              active ? "text-ink" : "text-ink/80 group-hover:text-ink"
                            )}>
                              {L(sound.label)}
                            </span>
                            <span className="text-[12px] text-ink/70">
                              {subtitleOf(sound)}
                            </span>
                          </div>
                        </div>
                        <div className="relative z-10 pr-2">
                          {active && isPlaying ? (
                            <div className="w-1.5 h-1.5 rounded-full bg-teal-400 shadow-[0_0_8px_rgba(127,169,228,0.6)]" />
                          ) : null}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        </div>
        </div>
      </div>
    </div>
    </>
  );
}
