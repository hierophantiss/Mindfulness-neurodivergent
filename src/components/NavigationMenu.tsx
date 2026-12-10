import React, { useState, useEffect } from 'react';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { promptInstall } from '../lib/installPrompt';
import BackupDialog from './BackupDialogLazy';
import type { BackupMode } from './BackupDialog';
import { Home, BookOpen, Activity, LayoutGrid, Compass, Layers, BookA } from 'lucide-react';
import { MethodMark } from './MethodMark';
import { useTime } from '../contexts/TimeContext';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import { useTheme } from '../hooks/useTheme';
import { QuillIcon, SpiralIcon, SproutIcon, WavesIcon } from './placeIcons';
import NowPlaying from './NowPlaying';
import { usePageMissing } from '../lib/notFound';
import { isChunkLoadError, reloadOnceForUpdate } from '../lib/lazyWithReload';

// The open menu's panel is its own piece (NavigationMenuPanel): the bars are on
// every page from the start, the panel only once someone opens it. It is
// fetched quietly a few seconds after the first page, or as soon as a finger
// (or the mouse, or the keyboard) is on a "Menu" button; the menu opens when
// it is there, so it opens just as before, all at once.
type PanelComponent = typeof import('./NavigationMenuPanel').default;
let Panel: PanelComponent | null = null;
let panelLoading: Promise<PanelComponent> | null = null;
function loadPanel(): Promise<PanelComponent> {
  if (Panel) return Promise.resolve(Panel);
  panelLoading ??= import('./NavigationMenuPanel').then((m) => (Panel = m.default));
  panelLoading.catch(() => { panelLoading = null; });
  return panelLoading;
}
const prefetchPanel = () => { loadPanel().catch(() => {}); };

export default function NavigationMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [backupMode, setBackupMode] = useState<BackupMode | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  // Opens the menu, once its panel is there (at once if it already is).
  const openMenu = React.useCallback(() => {
    if (Panel) { setIsOpen(true); return; }
    loadPanel().then(() => setIsOpen(true), (err) => {
      // An old version's piece that is gone: reload once into the new version.
      if (isChunkLoadError(err)) reloadOnceForUpdate();
    });
  }, []);

  // The home page's "In the Menu" line opens it.
  useEffect(() => {
    window.addEventListener('open-menu', openMenu);
    return () => window.removeEventListener('open-menu', openMenu);
  }, [openMenu]);

  // The panel's piece, fetched ahead a few seconds after the first page, when the phone is idle.
  useEffect(() => {
    if (Panel) return;
    type IdleFn = (cb: () => void, o?: { timeout: number }) => number;
    const idle = (window as Window & { requestIdleCallback?: IdleFn }).requestIdleCallback;
    const t = window.setTimeout(() => { if (idle) idle(prefetchPanel, { timeout: 4000 }); else prefetchPanel(); }, 3000);
    return () => clearTimeout(t);
  }, []);

  const handleInstallClick = async () => {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
    const isIframe = window.self !== window.top;
    
    if (await promptInstall()) {
      // The browser's own install window opened (and closed).
    } else if (isIframe) {
       showToast(language === 'el'
         ? 'Άνοιξέ το σε νέο παράθυρο για εγκατάσταση.'
         : 'Open the app in a new tab to enable installation.');
    } else if (isIOS) {
      showToast(language === 'el' 
        ? 'Εγκατάσταση: πάτα «Κοινοποίηση» ⎋ και «Προσθήκη στην Οθόνη Αφετηρίας» ⊞.' 
        : 'Install Web App: Tap “Share” ⎋ and then “Add to Home Screen” ⊞.');
    } else {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone;
      if (isStandalone) {
        showToast(language === 'el' ? 'Η εφαρμογή είναι ήδη εγκατεστημένη.' : 'The app is already installed.');
      } else {
        const isSamsungBrowser = navigator.userAgent.includes('SamsungBrowser');
        showToast(language === 'el' 
          ? isSamsungBrowser
             ? 'Samsung Internet: πάτα το εικονίδιο λήψης (βέλος) στη γραμμή διεύθυνσης ή «Προσθήκη σελίδας σε» > «Αρχική οθόνη» από το μενού.'
             : 'Εγκατάσταση: πάτα τις 3 τελείες (Μενού Chrome) και μετά «Εγκατάσταση εφαρμογής» ή «Προσθήκη στην αρχική οθόνη».' 
          : isSamsungBrowser
             ? 'Samsung Internet: Tap the download icon in URL bar or “Add page to” > “Home screen” from menu.'
             : 'Installation: Tap the 3 dots (Chrome Menu) and select “Install app”.');
      }
    }
  };

  const handleNav = (path: string) => {
    setIsOpen(false);
    navigate(path);
  };


  // Esc closes the open menu.
  // The open menu holds the keyboard's focus: Tab stays in it, Escape closes it.
  const panelRef = useFocusTrap(isOpen, () => setIsOpen(false));

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const { hour } = useTime();
  // On a phone a chapter is read without the bottom bar (zen reading);
  // on a computer the side bar stays, it takes nothing from the text.
  // (An unknown chapter shows the "not found" page, with the bar.)
  const missing = usePageMissing();
  const zenReading = !missing && /^\/chapters\/\d+/.test(location.pathname);

  const mainNavItems = [
    // Home is "/" itself: "/dashboard" only redirects there, and the redirect
    // would be a second page change (an empty page fading out) on the way home.
    { path: '/', icon: <Home size={18} />, labelEn: 'Home', labelEl: 'Αρχική' },
    { path: '/chapters', icon: <BookOpen size={18} />, labelEn: 'Book', labelEl: 'Βιβλίο' },
    { path: '/practice', icon: <Activity size={18} />, labelEn: 'Practice', labelEl: 'Πρακτική' },
    { path: '/journal', icon: <QuillIcon size={18} />, labelEn: 'Journal', labelEl: 'Ημερολόγιο' },
  ];

  const el = language === 'el';
  const isActivePath = (path: string) =>
    path === '/' ? location.pathname === '/' || location.pathname === '/dashboard' : location.pathname.startsWith(path);
  // The computer's side bar: every place in the app, always in the same order.
  const sideItems = [
    { path: '/', Icon: Home, label: el ? 'Αρχική' : 'Home' },
    { path: '/chapters', Icon: BookOpen, label: el ? 'Βιβλίο' : 'Book' },
    { path: '/practice', Icon: Activity, label: el ? 'Πρακτική' : 'Practice' },
    { path: '/sanctuary', Icon: WavesIcon, label: el ? 'Καταφύγιο' : 'Sanctuary' },
    { path: '/program', Icon: SproutIcon, label: el ? 'Πρόγραμμα' : 'Program' },
    { path: '/journal', Icon: QuillIcon, label: el ? 'Ημερολόγιο' : 'Journal' },
    { path: '/cards', Icon: Layers, label: el ? 'Κάρτες' : 'Cards' },
    { path: '/rabbithole', Icon: SpiralIcon, label: el ? 'Κουνελότρυπα' : 'Rabbit Hole' },
    { path: '/method', Icon: Compass, label: el ? 'Η Μέθοδος' : 'The Method' },
    { path: '/glossary', Icon: BookA, label: el ? 'Γλωσσάρι' : 'Glossary' },
  ];
  const nightDim = hour >= 21 || hour < 5;

  return (
    <>
      {/* Computer: a side bar in place of the bottom bar. */}
      <nav data-nosnippet aria-label={el ? 'Κύρια πλοήγηση' : 'Main navigation'} className="hidden desk:flex fixed left-0 top-0 bottom-0 z-40 w-[248px] flex-col gap-1 px-[18px] pt-7 pb-5 bg-[rgb(8_10_20/0.42)] border-r border-white/[0.06] overflow-y-auto">
        <Link to="/" className="flex items-center gap-3 px-2 pb-6 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--tint-blue-mark)]">
          <MethodMark small dim={nightDim} className="w-10 h-10 shrink-0" />
          <span className="flex flex-col gap-[3px] min-w-0">
            <span className="keep-font font-display text-[17px] leading-none text-sign-gold whitespace-nowrap">{el ? 'Ενσυνειδητότητα' : 'Mindfulness'}</span>
            <span className="text-[12.5px] leading-tight text-ink/70 [text-wrap:balance]">{el ? 'Για νου που τρέχει ή κλειδώνει' : 'For minds that race or lock in'}</span>
          </span>
        </Link>
        {sideItems.map(({ path, Icon, label }) => {
          const on = isActivePath(path);
          return (
            <Link
              key={path}
              to={path}
              aria-current={on ? 'page' : undefined}
              className={`flex items-center gap-3 h-11 px-3 rounded-[14px] text-[15px] transition-colors ${on ? 'bg-[var(--color-sign-gold)]/[0.09] text-sign-gold' : 'text-ink/80 hover:bg-white/[0.04] hover:text-ink'}`}
            >
              <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
              <span className="truncate">{label}</span>
            </Link>
          );
        })}
        <div className="flex-1 min-h-6" />
        <NowPlaying place="side" />
        <Link
          to="/practice/breath/sos-breath"
          className="keep-font flex items-center justify-center gap-2.5 h-12 rounded-2xl text-[14px] font-medium text-[var(--tint-rose-ink)] bg-[rgb(240_194_200/0.08)] border border-[rgb(240_194_200/0.36)] hover:bg-[rgb(240_194_200/0.12)] transition-colors"
        >
          <span className="tracking-[0.14em]">SOS</span>
          <span className="font-normal">{el ? 'Άμεση ηρέμηση' : 'Immediate calm'}</span>
        </Link>
        <div className="mt-3 flex items-center justify-between gap-2 px-1.5 text-[13px] text-ink/65">
          <button type="button" onClick={openMenu} onPointerDown={prefetchPanel} onMouseEnter={prefetchPanel} onFocus={prefetchPanel} aria-expanded={isOpen} className="flex items-center gap-1.5 min-h-[44px] hover:text-ink/90 transition-colors">
            <LayoutGrid size={14} aria-hidden="true" />
            {el ? 'Μενού' : 'Menu'}
          </button>
          <button
            type="button"
            onClick={() => setLanguage(el ? 'en' : 'el')}
            aria-label={el ? 'Switch to English' : 'Αλλαγή σε Ελληνικά'}
            className="min-h-[44px] hover:text-ink/90 transition-colors"
          >
            {el ? 'English' : 'Ελληνικά'}
          </button>
          <Link to="/about" className="flex items-center min-h-[44px] hover:text-ink/90 transition-colors">
            {el ? 'Σχετικά' : 'About'}
          </Link>
        </div>
      </nav>

      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.4 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[10000] bg-zinc-800/90 border border-white/10 text-ink text-sm font-medium px-6 py-3 rounded-full shadow-[0_8px_32px_rgba(0,0,0,0.4)] backdrop-blur-xl whitespace-nowrap text-center max-w-[90vw] truncate"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Navigation */}
      {/* A solid bar along the bottom edge: no text shows through it or around it. */}
      {!zenReading && (
      <div data-nosnippet className="fixed left-0 right-0 bottom-0 z-40 rounded-t-[22px] bg-[var(--color-surface)] border-t border-white/[0.09] shadow-[0_-14px_28px_-14px_rgb(0_0_0/0.7)] pt-1 pb-[calc(4px+env(safe-area-inset-bottom))] desk:hidden">
        <div className="flex items-center justify-around px-1 py-1 max-w-md mx-auto">
          {mainNavItems.map((item) => {
            // Home lives at "/" ("/dashboard" only redirects there).
            const isActive = location.pathname === item.path
              || (item.path === '/' && location.pathname === '/dashboard')
              || (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <motion.button
                key={item.path}
                onClick={() => handleNav(item.path)}
                data-prefetch={item.path}
                whileHover={{ y: -2, scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`flex flex-col items-center justify-center gap-1 transition-all duration-300 relative py-2 px-2 rounded-[18px] flex-1 ${
                  isActive
                    ? 'text-sign-gold'
                    : 'text-ink/75 hover:text-ink hover:bg-white/[0.03]'
                }`}
              >
                <div className={`relative z-10 transition-all duration-300 ${isActive ? 'scale-110 drop-shadow-[0_0_8px_rgba(230,194,126,0.45)]' : 'scale-100'}`}>
                  {item.icon}
                </div>
                <span className={`text-[11px] font-medium transition-all duration-300 font-sans ${isActive ? 'drop-shadow-md' : ''}`}>
                  {language === 'en' ? item.labelEn : item.labelEl}
                </span>
                
                {isActive && (
                  <motion.div 
                    layoutId="active-nav-bg" 
                    className="absolute inset-0 rounded-[18px] bg-[var(--color-sign-gold)]/10 pointer-events-none" 
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
              </motion.button>
            );
          })}
          
          
          <motion.button
            onClick={openMenu}
            onPointerDown={prefetchPanel}
            onMouseEnter={prefetchPanel}
            onFocus={prefetchPanel}
            whileHover={{ y: -2, scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`flex flex-col items-center justify-center gap-1 transition-all duration-300 relative py-2 px-2 rounded-[18px] flex-1 ${
              isOpen
                ? 'text-sign-gold bg-[var(--color-sign-gold)]/10'
                : 'text-ink/75 hover:text-ink hover:bg-white/[0.03]'
            }`}
          >
            <div className={`transition-all duration-300 relative z-10 ${isOpen ? 'scale-110 rotate-90 drop-shadow-[0_0_8px_rgba(230,194,126,0.45)]' : 'scale-100'}`}>
              <LayoutGrid size={18} />
            </div>
            <span className={`text-[11px] font-medium transition-all duration-300 font-sans ${isOpen ? 'drop-shadow-md' : ''}`}>
              {language === 'en' ? 'Menu' : 'Μενού'}
            </span>
          </motion.button>
        </div>
      </div>
      )}

      {/* Slide-Up / Slide-Over Menu for More Items */}
      <AnimatePresence>
        {isOpen && Panel && (
          <Panel
            key="menu"
            panelRef={panelRef}
            places={sideItems.filter(i => ['/cards', '/method', '/glossary'].includes(i.path))}
            onClose={() => setIsOpen(false)}
            onNav={handleNav}
            onBackup={setBackupMode}
          />
        )}
      </AnimatePresence>
      <BackupDialog mode={backupMode} onClose={() => setBackupMode(null)} />
    </>
  );
}

