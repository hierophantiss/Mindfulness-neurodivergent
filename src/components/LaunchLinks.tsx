import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { listenForLaunchLinks } from '../lib/launchLink';

/**
 * Inside the Android app only (App.tsx loads it there): a shortcut on the
 * app's icon or a button of the home-screen widget opens the app at its page
 * (lib/launchLink.ts). Inside the router, so the page opens under the
 * language the person chose.
 */
export default function LaunchLinks() {
  const navigate = useNavigate();
  // The router's navigate changes with every page: the listener stays the same.
  const go = useRef(navigate);
  useEffect(() => { go.current = navigate; }, [navigate]);
  useEffect(() => listenForLaunchLinks((path) => go.current(path)), []);
  return null;
}
