// "Rate on Google Play": a quiet link, nothing asked and nothing tracked.
// In the Android app the web view hands any address outside the app to the
// phone (Capacitor's Bridge.launchIntent, the same way the feedback email
// opens), and the Play Store app takes over its own address; with no Play
// Store app the phone's browser shows the page. In an Android browser it is a
// plain link, which the Play Store takes over by itself.
import { isNative } from './native';

export const PLAY_URL = 'https://play.google.com/store/apps/details?id=org.neurodivergent_mindfulness.app';

/** The link is only offered where the Play Store is: the Android app and Android browsers. */
export function canRateOnPlay(): boolean {
  return isNative() || (typeof navigator !== 'undefined' && /Android/.test(navigator.userAgent));
}

/** In the app: leave through the phone. Returns true when it handled the click. */
export function openPlayStore(): boolean {
  if (!isNative()) return false;
  window.location.href = PLAY_URL;
  return true;
}
