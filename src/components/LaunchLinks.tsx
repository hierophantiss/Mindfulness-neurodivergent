import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { launchTarget, listenForLaunchLinks, revealCheckin } from '../lib/launchLink';
import { useCompanion } from '../hooks/useCompanion';
import { useAccessibility } from '../hooks/useAccessibility';

/**
 * Inside the Android app only (App.tsx loads it there): a shortcut on the
 * app's icon or the home-screen widget opens the app at its page
 * (lib/launchLink.ts). Inside the router, so the page opens under the
 * language the person chose. The widget's cat, before any chapter has been
 * opened, opens Home with the cat's sheet (`/?open=cat`), once. A link to
 * `/?open=checkin` opens Home with «Πώς νιώθεις τώρα;» in view and focused
 * (the widget's cat, if its switch is turned to it).
 */
export default function LaunchLinks() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { setSheetVisible } = useCompanion();
  // The router's navigate changes with every page: the listener stays the same.
  const go = useRef(navigate);
  useEffect(() => { go.current = navigate; }, [navigate]);
  const { reduceMotion } = useAccessibility();
  const catPending = useRef(false);
  const [catAsked, setCatAsked] = useState(0);
  const checkinPending = useRef(false);
  const [checkinAsked, setCheckinAsked] = useState(0);

  useEffect(() => listenForLaunchLinks((path) => {
    const { to, cat, checkin } = launchTarget(path);
    go.current(to);
    if (cat) { catPending.current = true; setCatAsked((n) => n + 1); }
    if (checkin) { checkinPending.current = true; setCheckinAsked((n) => n + 1); }
  }), []);

  // «Πώς νιώθεις τώρα;»: once Home is there (it loads on its own), in view and focused.
  useEffect(() => {
    if (!checkinPending.current || pathname !== '/') return;
    let tries = 0;
    let t = 0;
    const attempt = () => {
      if (!checkinPending.current) return;
      if (revealCheckin(document, !reduceMotion) || ++tries > 50) { checkinPending.current = false; return; }
      t = window.setTimeout(attempt, 100);
    };
    t = window.setTimeout(attempt, 60);
    return () => window.clearTimeout(t);
  }, [checkinAsked, pathname, reduceMotion]);

  // Once Home shows, the sheet opens: a moment after the change of page, so
  // the sheet does not take it for a tap on one of its own links.
  useEffect(() => {
    if (!catPending.current || pathname !== '/') return;
    const t = window.setTimeout(() => { catPending.current = false; setSheetVisible(true); }, 60);
    return () => window.clearTimeout(t);
  }, [catAsked, pathname, setSheetVisible]);

  return null;
}
