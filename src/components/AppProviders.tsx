import React, { type ReactNode } from 'react';
import { TimeProvider } from '../contexts/TimeContext';
import { LanguageProvider } from '../hooks/useLanguage';
import { ThemeProvider } from '../hooks/useTheme';
import { RewardProvider } from '../contexts/RewardContext';
import { ProgressProvider } from '../contexts/ProgressContext';
import { ActivityTrackerProvider } from '../contexts/ActivityTrackerContext';
import { AudioProvider } from '../contexts/AudioContext';
import { AccessibilityProvider } from '../hooks/useAccessibility';
import { CompanionProvider } from '../hooks/useCompanion';

type Provider = React.ComponentType<{ children: ReactNode }>;

/**
 * Everything the whole app shares, outermost first. None of them depends on
 * another, so the order only matters for reading; a new one goes in this list.
 * (The router sits inside, in App.tsx: it is remounted on a language switch,
 * and these keep their state through that.)
 */
// (No HelmetProvider: with React 19 it only passes its children through, and
// <Helmet> needs none. The page heads, components/SEO.tsx, load their code only
// when the head changes, so it is not part of the app's first piece.)
const PROVIDERS: Provider[] = [
  TimeProvider,               // time of day (greeting, sky)
  LanguageProvider,           // Greek / English
  ThemeProvider,
  RewardProvider,             // the soft bell when something is finished
  ProgressProvider,           // chapters finished, programme days done
  ActivityTrackerProvider,    // the record of practices (lib/activityLog.ts)
  AudioProvider,              // background sounds (lib/sound.ts engine)
  AccessibilityProvider,      // reduce motion
  CompanionProvider,          // the cat: where you read, programme day
];

export function AppProviders({ children }: { children: ReactNode }) {
  return <>{PROVIDERS.reduceRight<ReactNode>((inner, P) => <P>{inner}</P>, children)}</>;
}
