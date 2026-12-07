import React, { Suspense, useEffect } from 'react';
import { BrowserRouter, HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import { AppProviders } from './components/AppProviders';
import { lazyWithReload } from './lib/lazyWithReload';
import { useLanguage } from './hooks/useLanguage';
import { arrivingText, dropArrivingText } from './lib/firstPaint';
import { isNative } from './lib/native';

const InteractiveBackground = lazyWithReload(() => import('./components/InteractiveBackground').then(m => ({ default: m.InteractiveBackground })));
const Dashboard = lazyWithReload(() => import('./pages/Dashboard'));
const Chapters = lazyWithReload(() => import('./pages/Chapters'));
const NotFound = lazyWithReload(() => import('./pages/NotFound'));
const ChapterDetail = lazyWithReload(() => import('./pages/ChapterDetail'));
const Program = lazyWithReload(() => import('./pages/Program'));
const ProgramWeek = lazyWithReload(() => import('./pages/ProgramWeek'));
const Practice = lazyWithReload(() => import('./pages/Practice'));
const PracticeMicrodoses = lazyWithReload(() => import('./pages/PracticeMicrodoses'));
const BreathRoute = lazyWithReload(() => import('./pages/BreathRoute'));
const PracticeSection = lazyWithReload(() => import('./components/PracticeSection'));
const PracticeSwaying = lazyWithReload(() => import('./pages/PracticeSwaying'));
const Journal = lazyWithReload(() => import('./pages/Journal'));
const Faq = lazyWithReload(() => import('./pages/Faq'));
const Privacy = lazyWithReload(() => import('./pages/Privacy'));
const Accessibility = lazyWithReload(() => import('./pages/Accessibility'));
const Cards = lazyWithReload(() => import('./pages/Cards'));
const Install = lazyWithReload(() => import('./pages/Install'));
const GenericExercise = lazyWithReload(() => import('./pages/GenericExercise'));
const Method = lazyWithReload(() => import('./pages/Method'));
const Methodology = lazyWithReload(() => import('./pages/Methodology'));
const Glossary = lazyWithReload(() => import('./pages/Glossary'));
const About = lazyWithReload(() => import('./pages/About'));
const RabbitHole = lazyWithReload(() => import('./pages/RabbitHole'));
const Sanctuary = lazyWithReload(() => import('./pages/Sanctuary'));
const Settings = lazyWithReload(() => import('./pages/Settings'));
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
  return (
    <div role="status" aria-label="Loading" className="flex items-center justify-center min-h-[50vh] bg-transparent">
      <div className="w-3 h-3 rounded-full bg-indigo-400/50 animate-pulse"></div>
    </div>
  );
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
