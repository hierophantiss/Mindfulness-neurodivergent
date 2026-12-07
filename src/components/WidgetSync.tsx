import { useEffect } from 'react';
import { useCompanion } from '../hooks/useCompanion';
import { useLanguage } from '../hooks/useLanguage';
import { tellWidget, widgetState } from '../lib/quickWidget';

/**
 * Inside the Android app only (App.tsx loads it there): keeps the home-screen
 * widget in step with the app — its language, and the last chapter opened,
 * under the cat (lib/quickWidget.ts). Nothing leaves the phone.
 */
export default function WidgetSync() {
  const { language } = useLanguage();
  const { companionData } = useCompanion();
  const state = widgetState(language, companionData);
  const key = JSON.stringify(state);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` is `state`, as text
  useEffect(() => { void tellWidget(state); }, [key]);
  return null;
}
