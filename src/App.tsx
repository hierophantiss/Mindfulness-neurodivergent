import React, { Suspense, useEffect } from 'react';
import { BrowserRouter, HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import { AppProviders } from './components/AppProviders';
import { lazyWithReload } from './lib/lazyWithReload';
import { lazyRoute, QuietDot } from './lib/lazyRoute';
import { useLanguage } from './hooks/useLanguage';
import { arrivingText, dropArrivingText } from './lib/firstPaint';
import { isNative } from './lib/native';

const InteractiveBackground = lazyWithReload(() => import('./components/InteractiveBackground').then(m => ({ default: m.InteractiveBackground })));
const Dashboard = lazyRoute('Dashboard');
const Chapters = lazyRoute('Chapters');
const NotFound = lazyWithReload(() => import('./pages/NotFound'));
const ChapterDetail = lazyRoute('ChapterDetail');
const Program = lazyRoute('Program');
const ProgramWeek = lazyRoute('ProgramWeek');
const Practice = lazyRoute('Practice');
const PracticeMicrodoses = lazyRoute('PracticeMicrodoses');
const BreathRoute = lazyRoute('BreathRoute');
const PracticeSection = lazyRoute('PracticeSection');
const PracticeSwaying = lazyRoute('PracticeSwaying');
const Journal = lazyRoute('Journal');
const Faq = lazyRoute('Faq');
const Privacy = lazyRoute('Privacy');
const Accessibility = lazyRoute('Accessibility');
const Cards = lazyRoute('Cards');
const Install = lazyRoute('Install');
const GenericExercise = lazyRoute('GenericExercise');
const Method = lazyRoute('Method');
const Methodology = lazyRoute('Methodology');
const Glossary = lazyRoute('Glossary');
const About = lazyRoute('About');
const RabbitHole = lazyRoute('RabbitHole');
const Sanctuary = lazyRoute('Sanctuary');
const Settings = lazyRoute('Settings');
const PrintWorkbook = lazyWithReload(() => import('./pages/PrintWorkbook'));
// The Android app's shortcuts and widget open a page (lib/launchLink.ts); never on the website.
const LaunchLinks = lazyWithReload(() => import('./components/LaunchLinks'));
// …and its home-screen widget shows the last chapter opened, in the app's language (lib/quickWidget.ts).
const WidgetSync = lazyWithReload(() => import('./components/WidgetSync'));

// While a page's code loads: on the first page of a visit, the text it arrived
// with (see lib/firstPaint.ts); afterwards, a quiet dot.
const FallbackLoader = () => {
  const arriving = arrivingText();
  if (arriving) return <div className="arriving-text" aria-busy="true" dangerouslySetInnerHTML={{ __html: arriving }} />;
  return <QuietDot />;
};

function FirstPageShown() {
  useEffect(() => dropArrivingText(), []);
  return null;
}

/**
 * Keeps the /el or /en prefix of the address bar in step with the language
 * the person is reading. Switching language used to change only the text,
 * so a page read in Greek could still sit at /en/... and be shared (or
 * bookmarked) as the English version. Runs before the router renders, so the
 * router always starts from the corrected address.
 */
function syncLanguagePrefix(language: 'el' | 'en'): string {
  const { pathname, search, hash } = window.location;
  const match = pathname.match(/^\/(en|el)(?=\/|$)/);
  const isInstalledApp =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(display-mode: standalone)').matches;

  // The bare root is the language-neutral entry (x-default) for search
  // engines; it only gets a prefix inside the installed app.
  if (!match && !(pathname === '/' && isInstalledApp)) return '';

  const rest = match ? pathname.slice(match[0].length) : '';
  const target = `/${language}${rest === '/' ? '' : rest}`;
  if (target !== pathname) {
    window.history.replaceState(window.history.state, '', `${target}${search}${hash}`);
  }
  return `/${language}`;
}

function AppContent() {
  const { language } = useLanguage();
  const isIframe = window.self !== window.top;
  const Router = isIframe ? HashRouter : BrowserRouter;
  const iframeMatch = isIframe ? window.location.pathname.match(/^\/(en|el)/) : null;
  const basename = isIframe ? (iframeMatch ? iframeMatch[0] : '') : syncLanguagePrefix(language);

  return (
    // A language switch changes the basename, which remounts the router so it
    // reads the corrected address (the shared state lives above it, in AppProviders).
    <Router key={basename} basename={basename}>
      <InteractiveBackground />
      {isNative() && <Suspense fallback={null}><LaunchLinks /><WidgetSync /></Suspense>}
      <Suspense fallback={<FallbackLoader />}>
        <Routes>
          <Route path="/workbook/print" element={<PrintWorkbook />} />
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="dashboard" element={<Navigate to="/" replace />} />
            <Route path="method" element={<Method />} />
            <Route path="methodology" element={<Methodology />} />
            <Route path="glossary" element={<Glossary />} />
            <Route path="about" element={<About />} />
            <Route path="rabbithole" element={<RabbitHole />} />
            <Route path="rabbithole/:articleId" element={<RabbitHole />} />
            <Route path="chapters" element={<Chapters />} />
            <Route path="chapters/:id" element={<ChapterDetail />} />
            <Route path="program" element={<Program />} />
            <Route path="program/week/:weekId" element={<ProgramWeek />} />
            <Route path="practice" element={<Practice />} />
            <Route path="practice/grounding" element={<PracticeSection />} />
            <Route path="practice/swaying" element={<PracticeSwaying />} />
            {/* The old "Movement & Breath" page: its link opens Movement and Tai Chi. */}
            <Route path="practice/movement" element={<Navigate to="/practice?category=movement" replace />} />
            <Route path="practice/microdoses" element={<PracticeMicrodoses />} />
            <Route path="practice/breath/:id" element={<BreathRoute />} />
            <Route path="practice/:category/:id" element={<GenericExercise />} />
            <Route path="journal" element={<Journal />} />
            <Route path="sanctuary" element={<Sanctuary />} />
            <Route path="settings" element={<Settings />} />
            <Route path="faq" element={<Faq />} />
            <Route path="privacy" element={<Privacy />} />
            <Route path="accessibility" element={<Accessibility />} />
            <Route path="cards" element={<Cards />} />
            <Route path="install" element={<Install />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
        <FirstPageShown />
      </Suspense>
    </Router>
  );
}

export default function App() {
  return (
    <AppProviders>
      <AppContent />
    </AppProviders>
  );
}
