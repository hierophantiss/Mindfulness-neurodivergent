import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { launchTarget, listenForLaunchLinks } from '../lib/launchLink';
import { useCompanion } from '../hooks/useCompanion';

/**
 * Inside the Android app only (App.tsx loads it there): a shortcut on the
 * app's icon or the home-screen widget opens the app at its page
 * (lib/launchLink.ts). Inside the router, so the page opens under the
 * language the person chose. The widget's cat, before any chapter has been
 * opened, opens Home with the cat's sheet («Πώς νιώθεις;»), once.
 */
export default function LaunchLinks() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { setSheetVisible } = useCompanion();
  // The router's navigate changes with every page: the listener stays the same.
  const go = useRef(navigate);
  useEffect(() => { go.current = navigate; }, [navigate]);
  const catPending = useRef(false);
  const [catAsked, setCatAsked] = useState(0);

  useEffect(() => listenForLaunchLinks((path) => {
    const { to, cat } = launchTarget(path);
    go.current(to);
    if (cat) { catPending.current = true; setCatAsked((n) => n + 1); }
  }), []);

  // Once Home shows, the sheet opens: a moment after the change of page, so
  // the sheet does not take it for a tap on one of its own links.
  useEffect(() => {
    if (!catPending.current || pathname !== '/') return;
    const t = window.setTimeout(() => { catPending.current = false; setSheetVisible(true); }, 60);
    return () => window.clearTimeout(t);
  }, [catAsked, pathname, setSheetVisible]);

  return null;
}
