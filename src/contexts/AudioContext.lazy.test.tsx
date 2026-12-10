import { describe, it, expect, beforeAll } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { FakeAudioContext } from '../test/fakeWebAudio';
import { AudioProvider, loadAmbientLayers, loadAudioGraph, useAudioMixer } from './AudioContext';

// The sound graph and the background sounds are separate pieces that load the
// first time a sound plays. A sound asked for before they have loaded starts
// once they are there, and one whose session was replaced or stopped
// meanwhile never starts.

let ctx: FakeAudioContext;
class Ctx extends FakeAudioContext { constructor() { super(); ctx = this; } }
beforeAll(() => { (window as unknown as { AudioContext: unknown }).AudioContext = Ctx; });

const wrapper = ({ children }: { children: ReactNode }) => <AudioProvider>{children}</AudioProvider>;
const buffers = () => ctx.playing().filter((n) => n.kind === 'buffer');

const tones = () => ctx.playing().filter((n) => n.kind === 'oscillator');

describe('the sound graph that loads on first use', () => {
  it('builds the sound when it arrives, only for the session still playing', async () => {
    const { result } = renderHook(() => useAudioMixer(), { wrapper });
    const tone = { base: 200, beat: 6, pulse: 0 };
    // Asked for, stopped, asked for again, all before the graph has loaded:
    // only the last one sounds, once.
    act(() => result.current.startAudio(tone));
    act(() => result.current.stopAudio());
    act(() => result.current.startAudio(tone));
    expect(result.current.isPlaying).toBe(true);
    expect(ctx.of('oscillator')).toHaveLength(0);
    await act(async () => { await loadAudioGraph(); });
    expect(tones()).toHaveLength(2);                       // one tone in each ear
  });
});

describe('background sounds that load on first use', () => {
  it('start when they arrive, only for the session still playing', async () => {
    const { result } = renderHook(() => useAudioMixer(), { wrapper });
    await act(async () => { await loadAudioGraph(); });
    const rain = { base: 0, beat: 0, disableSynth: true, ambientLayers: ['rain' as const] };
    // Rain asked for twice before the sounds have loaded: the first session is
    // replaced by the second, so only the second one's rain may start.
    act(() => result.current.startAudio(rain));
    act(() => result.current.startAudio(rain));
    expect(buffers()).toHaveLength(0);
    await act(async () => { await loadAmbientLayers(); });
    const once = buffers().length;
    expect(once).toBeGreaterThan(0);

    // Loaded now: a new session's rain starts at once, and it is one rain.
    act(() => result.current.startAudio(rain));
    expect(buffers()).toHaveLength(once);
  });
});
