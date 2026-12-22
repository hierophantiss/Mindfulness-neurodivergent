// The first visit: the home page shows a "First time here" card in its own
// flow (never over the page): one method in four steps, and three ways to
// start. Once something is begun it becomes "The first four steps"
// (lib/firstSteps.ts), and it goes for good when those are over or it is put
// away (the author, 22/12/2026: a tap alone does not lose it). The three
// short welcome screens (who the app is for, that it is not therapy, no
// streaks) open from About, the cat's sheet and the card itself when asked again.

import { canKeepData, deviceStorage } from './storage';
import { hasDataWorthKeeping } from './dataSafety';

const SEEN_KEY = 'onboarding_completed';
/** '1': this device started with this version, new; '0': it was used before. */
export const NEW_HERE_KEY = 'n_mindfulness_new_here';

/** Has this device seen (or put away) the welcome? */
export function welcomeSeen(): boolean {
  try { return localStorage.getItem(SEEN_KEY) === 'true'; } catch { return true; }
}

/** The welcome was seen or put away: the home page's welcome card goes for good. */
export function markWelcomeSeen() {
  askedAgain = false;
  try {
    localStorage.setItem(SEEN_KEY, 'true');
    localStorage.setItem('hasCompletedOnboarding', 'true'); // older key
  } catch { /* private mode */ }
  window.dispatchEvent(new Event('welcome-seen'));
}

/**
 * Whether this device had been used before: something done, read, written or
 * answered, the welcome put away, or a place the cat already spoke about.
 */
export function usedBefore(storage: Storage = deviceStorage()): boolean {
  try {
    if (storage.getItem(SEEN_KEY) === 'true' || storage.getItem('hasCompletedOnboarding') === 'true') return true;
    if (hasDataWorthKeeping(storage)) return true;
    const list = (key: string) => {
      const v = JSON.parse(storage.getItem(key) || '[]');
      return Array.isArray(v) ? v.length : 0;
    };
    if (list('neurodivergent_mindfulness_detailed_activity_logs') > 0) return true;
    if (list('companion_tips_seen') > 0) return true;
    if ((Number(storage.getItem('n_mindfulness_checkin_uses')) || 0) > 0) return true;
  } catch {
    return true;   // unreadable: better quiet than a welcome to someone who knows the app
  }
  return false;
}

/**
 * Said once, when the app starts for the first time with this version (main.tsx):
 * new here, or used before. Kept, so that what a new person does on the first
 * day (a practice, a note) does not make the app forget they are new.
 */
export function noteFirstStart(storage: Storage = deviceStorage()) {
  try {
    // Storage blocked: nothing would be remembered, so no first-visit words at every visit either.
    if (storage === deviceStorage() && !canKeepData()) return;
    if (storage.getItem(NEW_HERE_KEY) !== null) return;
    storage.setItem(NEW_HERE_KEY, usedBefore(storage) ? '0' : '1');
  } catch { /* storage off: nothing to keep */ }
}

/** This device began with this version (the first-visit card and the one-line notes are for it). */
export function newHere(storage: Storage = deviceStorage()): boolean {
  try { return storage.getItem(NEW_HERE_KEY) === '1'; } catch { return false; }
}

/** The home page's "First time here" card: for someone new until the first steps are over or it is put away. */
export function showFirstWelcome(): boolean {
  return newHere() && !welcomeSeen();
}

// "Get to know the app" in Menu › Help and in Settings shows the card again
// (the card says it can be found there). Asked from another page, the home
// page finds the request when it opens; it stands (for this visit) until the
// card is closed, so a page that opens twice does not lose it.
let askedAgain = false;
export const WELCOME_AGAIN_EVENT = 'welcome-again';

/** The card asked for again has been used: back to what the home page was showing. */
export function endAskedAgain() {
  askedAgain = false;
}

/** Show the "First time here" card again (the home page listens; go there too). */
export function askWelcomeAgain() {
  askedAgain = true;
  window.dispatchEvent(new Event(WELCOME_AGAIN_EVENT));
}

/** Whether the card was asked for again and not yet closed. */
export function welcomeAskedAgain(): boolean {
  return askedAgain;
}

// While the card is on the home page, it is the only voice: the floating cat
// steps away and no one-line note shows.
let cardUp = false;
const cardListeners = new Set<() => void>();

export function setWelcomeCardUp(up: boolean) {
  if (cardUp === up) return;
  cardUp = up;
  cardListeners.forEach((l) => l());
}
export function welcomeCardUp(): boolean { return cardUp; }
export function onWelcomeCard(listener: () => void): () => void {
  cardListeners.add(listener);
  return () => { cardListeners.delete(listener); };
}

/** Open the welcome screens (Layout listens and loads them). */
export function openWelcome() {
  window.dispatchEvent(new Event('show-welcome-modal'));
}

// The welcome ends with "How do you feel right now?". The answer is carried
// to the home page's check-in, which opens its suggestion at once: the first
// visit ends with a practice, not with a page of choices.
import type { CheckinChoice } from '../data/stateCheckin';

let pendingFeeling: CheckinChoice | null = null;

/** The welcome's answer, for the home page's check-in. */
export function askFeeling(id: CheckinChoice) {
  pendingFeeling = id;
  window.dispatchEvent(new Event('checkin-choose'));
}

/** The answer waiting for the check-in, if any (taken once). */
export function takePendingFeeling(): CheckinChoice | null {
  const id = pendingFeeling;
  pendingFeeling = null;
  return id;
}
