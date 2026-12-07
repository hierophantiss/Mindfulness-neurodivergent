import { useEffect, useRef } from 'react';

import { PhaseDef, PhaseLabel } from '../data/types-breath';
import { armPosAt } from '../lib/breathPhase';
export type { PhaseDef, PhaseLabel };

const DEFAULT_PHASES: PhaseDef[] = [
  { dur: 4000, armFrom: 0, armTo: 1 }, // inhale
  { dur: 2000, armFrom: 1, armTo: 1 }, // hold up
  { dur: 6000, armFrom: 1, armTo: 0 }, // exhale
  { dur: 1000, armFrom: 0, armTo: 0 }  // hold down
];

const DEFAULT_LABELS: PhaseLabel[] = [
  { text: 'Inhale', label: { el: "Εισπνοή", en: "Inhale" }, sub: { el: "σήκωσε τα χέρια αργά", en: "raise arms slowly" } },
  { text: 'Hold', label: { el: "Παύση", en: "Pause" }, sub: { el: "κράτα ψηλά", en: "hold high" } },
  { text: 'Exhale', label: { el: "Εκπνοή", en: "Exhale" }, sub: { el: "κατέβασε αργά", en: "lower slowly" } },
  { text: 'Hold', label: { el: "Παύση", en: "Pause" }, sub: { el: "νιώσε το βάρος", en: "feel the weight" } }
];

interface BreathCanvasProps {
  running: boolean;
  phases?: PhaseDef[];
  phaseLabels?: PhaseLabel[];
  cycles: number;
  onCycleComplete: (cycles: number) => void;
  onPhaseChange: (phase: PhaseLabel, index: number) => void;
  /** armPos 0..1 (how full the breath is), progress 0..1 within the current phase. */
  onTick?: (armPos: number, progress: number) => void;
  /** A new session starts the breath at its first phase; within one session,
   *  a pause and «Συνέχισε» go on from where the breath stopped. */
  session?: number;
}

/**
 * The breathing clock. Draws nothing: it runs the phases, reports how full the
 * breath is and how far the current phase has gone, and counts the cycles.
 */
export default function BreathCanvas({
  running,
  phases = DEFAULT_PHASES,
  phaseLabels = DEFAULT_LABELS,
  cycles,
  onCycleComplete,
  onPhaseChange,
  onTick,
  session = 0,
}: BreathCanvasProps) {
  const state = useRef({
    phaseIdx: 0,
    phaseStartTime: performance.now(),
    cycles: 0,
    /** How far the current phase had gone when the breath was paused (ms). */
    pausedElapsed: 0,
    wasRunning: false,
  });

  // A new session or a new rhythm: from the first phase.
  useEffect(() => {
    state.current.phaseIdx = 0;
    state.current.pausedElapsed = 0;
  }, [phases, session]);

  // Paused: remember where in the phase the breath was. Running again: go on from there.
  useEffect(() => {
    const s = state.current;
    const now = performance.now();
    if (running) {
      s.phaseStartTime = now - s.pausedElapsed;
    } else if (s.wasRunning) {
      const dur = phases[s.phaseIdx]?.dur ?? 0;
      s.pausedElapsed = Math.max(0, Math.min(now - s.phaseStartTime, dur));
    }
    s.wasRunning = running;
  }, [running, phases, session]);

  useEffect(() => {
    state.current.cycles = cycles;
  }, [cycles]);

  // The frames run only while the breath does. Paused, none is asked for: the
  // figure keeps the last tick, and running again goes on from where the
  // breath stopped (the effect above).
  useEffect(() => {
    let animId = 0;

    const tick = (now: number) => {
      const elapsed = now - state.current.phaseStartTime;
      const phase = phases[state.current.phaseIdx];
      const progress = Math.min(elapsed / phase.dur, 1);
      const armPos = armPosAt(phases, state.current.phaseIdx, progress);

      if (onTick) onTick(armPos, progress);

      if (progress >= 1) {
        state.current.phaseIdx = (state.current.phaseIdx + 1) % phases.length;
        // The next phase starts when this one ended (not at this frame), so
        // the breath keeps its time; after a long pause (a hidden tab) it
        // simply starts now.
        state.current.phaseStartTime = now - Math.min(elapsed - phase.dur, 100);
        onPhaseChange(phaseLabels[state.current.phaseIdx], state.current.phaseIdx);

        if (state.current.phaseIdx === 0) {
          state.current.cycles++;
          onCycleComplete(state.current.cycles);
        }
      }
      animId = requestAnimationFrame(tick);
    };

    if (running) animId = requestAnimationFrame(tick);
    onPhaseChange(phaseLabels[state.current.phaseIdx], state.current.phaseIdx);

    return () => cancelAnimationFrame(animId);
  }, [running, onCycleComplete, onPhaseChange]);

  return null;
}
