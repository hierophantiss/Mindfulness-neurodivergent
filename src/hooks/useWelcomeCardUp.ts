import { useSyncExternalStore } from 'react';
import { onWelcomeCard, welcomeCardUp } from '../lib/welcome';

/** Whether the home page's "First time here" card is showing (then it is the only voice). */
export function useWelcomeCardUp(): boolean {
  return useSyncExternalStore(onWelcomeCard, welcomeCardUp, () => false);
}
