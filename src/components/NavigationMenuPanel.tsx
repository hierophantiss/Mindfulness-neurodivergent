import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { BookOpen, X, Info, Music, EyeOff, Eye, Database, Download, Sparkles, Headphones, LetterText, Compass, Settings, HelpCircle } from 'lucide-react';
import type { BackupMode } from './BackupDialog';
import { useLanguage } from '../hooks/useLanguage';
import { useAccessibility } from '../hooks/useAccessibility';
import { useAudioMixer } from '../contexts/AudioContext';
import { askWelcomeAgain } from '../lib/welcome';

// The menu's open panel ("More options"). Its own piece, loaded before it
// first opens (NavigationMenu): the bottom bar and the side bar are on every
// page from the start, the panel only when someone opens it.

export interface MenuPlace { path: string; Icon: React.ElementType; label: string }

export default function NavigationMenuPanel({ panelRef, places, onClose, onNav, onBackup }: {
  panelRef: React.Ref<HTMLDivElement>;
  /** The places the home page does not list (phone only). */
  places: MenuPlace[];
  onClose: () => void;
  onNav: (path: string) => void;
  onBackup: (mode: BackupMode) => void;
}) {
  const { language, setLanguage } = useLanguage();
  const { reduceMotion, toggleReduceMotion, easyRead, toggleEasyRead } = useAccessibility();
  // A sound from the Sanctuary (or a chapter) playing: «Ήχοι» says so.
  const soundOn = !!useAudioMixer().nowPlaying;
  const el = language === 'el';

  return (
    <>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-[#0f1117]/70 backdrop-blur-sm z-[9998]"
        aria-hidden="true"
        onClick={onClose}
      />
      
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={language === 'en' ? 'More Options' : 'Περισσότερα'}
        data-nosnippet
        className="fixed bottom-0 left-0 right-0 mx-auto w-full max-w-[480px] max-h-[85vh] short:max-h-[94dvh] desk:left-[260px] desk:right-auto desk:bottom-4 desk:mx-0 desk:rounded-[2rem] desk:border desk:border-white/10 bg-[#1a1d27]/98 backdrop-blur-2xl border-t border-white/10 z-[9999] shadow-[0_-20px_50px_rgba(0,0,0,0.6)] flex flex-col rounded-t-[2rem]"
      >
        <div className="p-4 short:py-2 flex justify-between items-center border-b border-white/[0.08]">
          <span className="font-medium text-zinc-200 text-sm px-4">
            {language === 'en' ? 'More Options' : 'Περισσότερα'}
          </span>
          <button
            onClick={() => setLanguage(language === 'el' ? 'en' : 'el')}
            aria-label={language === 'el' ? 'Switch to English' : 'Αλλαγή σε Ελληνικά'}
            className="ml-auto mr-2 min-h-[44px] px-3 rounded-full border border-white/10 text-[12px] font-medium text-zinc-300 hover:bg-white/10 transition-colors"
          >
            {language === 'el' ? 'English' : 'Ελληνικά'}
          </button>
          <button aria-label={language === 'en' ? 'Close' : 'Κλείσιμο'} 
            onClick={onClose}
            className="w-11 h-11 rounded-full flex items-center justify-center text-zinc-400 hover:bg-white/10 hover:text-ink transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-[1] overflow-y-auto pt-6 short:pt-3 px-6 pb-6 short:pb-3 max-w-2xl mx-auto w-full flex flex-col gap-3">
          {/* On the phone, the places the home page does not list (on a computer they are in the side bar). */}
          <nav aria-label={el ? 'Τόποι της εφαρμογής' : 'Places in the app'} className="grid grid-cols-2 gap-2.5 desk:hidden">
            {places.map(({ path, Icon, label }) => (
              <Link
                key={path}
                to={path}
                onClick={onClose}
                className="flex items-center gap-3 min-h-[56px] px-4 rounded-2xl bg-white/[0.04] border border-white/[0.07] text-[14.5px] text-ink/90 hover:bg-white/[0.07] transition-colors [&:last-child:nth-child(odd)]:col-span-2"
              >
                <Icon size={19} aria-hidden="true" className="shrink-0 text-ink/75" />
                {label}
              </Link>
            ))}
          </nav>
          {/* Help: the home page's "First time here" again (it says it is here), and the questions people ask. */}
          <div role="group" aria-labelledby="menu-help" className="bg-white/[0.03] border border-white/[0.05] rounded-3xl p-4 flex flex-col gap-1">
            <span id="menu-help" className="text-[13px] font-medium text-ink/65 px-1 pb-1">{el ? 'Βοήθεια' : 'Help'}</span>
            <button
              type="button"
              onClick={() => { askWelcomeAgain(); onNav('/'); }}
              className="flex items-center gap-3 min-h-[48px] text-left rounded-2xl hover:bg-white/[0.03] transition-colors"
            >
              <span className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center bg-white/[0.05] text-zinc-300">
                <Compass size={18} aria-hidden="true" />
              </span>
              <span className="text-sm font-medium text-zinc-200">{el ? 'Γνώρισε την εφαρμογή' : 'Get to know the app'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNav('/faq')}
              data-prefetch="/faq"
              className="flex items-center gap-3 min-h-[48px] text-left rounded-2xl hover:bg-white/[0.03] transition-colors"
            >
              <span className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center bg-white/[0.05] text-zinc-300">
                <HelpCircle size={18} aria-hidden="true" />
              </span>
              <span className="text-sm font-medium text-zinc-200">{el ? 'Συχνές Ερωτήσεις' : 'Frequently asked questions'}</span>
            </button>
          </div>

          <div className="bg-white/[0.03] border border-white/[0.05] rounded-3xl p-4 flex flex-col gap-4">
            
            {/* The research: the same name as the page it opens, and in Settings. */}
            <button
              type="button"
              onClick={() => onNav('/methodology')}
              data-prefetch="/methodology"
              className="flex items-center gap-3 min-h-[44px] text-left rounded-2xl hover:bg-white/[0.03] transition-colors"
            >
              <span className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center bg-teal-500/10 text-teal-400">
                <Sparkles size={18} aria-hidden="true" />
              </span>
              <span className="flex flex-col">
                <span className="text-sm font-medium text-zinc-200">
                  {language === 'en' ? 'Evidence & Methodology' : 'Επιστημονική Θεμελίωση'}
                </span>
                <span className="text-[12px] text-teal-300">
                  {language === 'en' ? 'Scientific references' : 'Επιστημονικές αναφορές'}
                </span>
              </span>
            </button>
            
            <div className="w-full h-px bg-white/5 my-1" />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center bg-white/[0.05] text-zinc-300">
                  {reduceMotion ? <EyeOff size={18} /> : <Eye size={18} />}
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-zinc-200">
                    {language === 'en' ? 'Reduce motion' : 'Μειωμένη κίνηση'}
                  </span>
                  <span className="text-[12px] text-zinc-400">
                    {language === 'en' ? 'Nothing moves; the breath shows as light' : 'Τίποτα δεν κινείται· η αναπνοή φαίνεται με φως'}
                  </span>
                </div>
              </div>
              
              {/* Toggle Switch */}
              <button 
                onClick={toggleReduceMotion}
                role="switch"
                aria-checked={reduceMotion}
                aria-label={language === 'en' ? 'Reduce motion' : 'Μειωμένη κίνηση'}
                className={`hit-44 relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-teal-400 ${reduceMotion ? 'bg-amber-500' : 'bg-white/10'}`}
              >
                <span 
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${reduceMotion ? 'translate-x-6' : 'translate-x-1'}`}
                />
              </button>
            </div>

            {/* Reading: easy reading (also in Settings) */}
            {[
              { on: easyRead, toggle: toggleEasyRead, Icon: LetterText,
                label: language === 'en' ? 'Easy reading' : 'Εύκολη ανάγνωση',
                hint: language === 'en' ? 'Larger, with more space, no slanted text' : 'Μεγαλύτερα, με περισσότερο χώρο, χωρίς πλάγια' },
            ].map(({ on, toggle, Icon, label, hint }) => (
              <React.Fragment key={label}>
                <div className="w-full h-px bg-white/5 my-1" />
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center bg-white/[0.05] text-zinc-300">
                      <Icon size={18} />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-medium text-zinc-200">{label}</span>
                      <span className="text-[12px] text-zinc-400">{hint}</span>
                    </div>
                  </div>
                  <button
                    onClick={toggle}
                    role="switch"
                    aria-checked={on}
                    aria-label={label}
                    className={`hit-44 relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-teal-400 ${on ? 'bg-amber-500' : 'bg-white/10'}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${on ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>
              </React.Fragment>
            ))}
            
            <div className="w-full h-px bg-white/5 my-1"></div>
            
            {/* A copy of the data: the same names as in Settings. (Deleting everything is in Settings only.) */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center bg-white/[0.05] text-zinc-300">
                  <Database size={18} aria-hidden="true" />
                </div>
                <span className="text-sm font-medium text-zinc-200">
                  {language === 'en' ? 'A copy of your data' : 'Αντίγραφο των δεδομένων σου'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onBackup('save')}
                  className="min-h-[44px] px-3 bg-white/5 hover:bg-white/10 rounded-xl text-[13px] font-medium text-ink/90 transition-colors"
                >
                  {language === 'en' ? 'Save a copy' : 'Αποθήκευση αντιγράφου'}
                </button>
                <button
                  type="button"
                  onClick={() => onBackup('restore')}
                  className="min-h-[44px] px-3 bg-white/5 hover:bg-white/10 rounded-xl text-[13px] font-medium text-ink/90 transition-colors"
                >
                  {language === 'en' ? 'Restore from a copy' : 'Επαναφορά από αντίγραφο'}
                </button>
              </div>
            </div>
          </div>

          {/* Download the Book */}
          <div className="bg-teal-500/10 border border-teal-500/20 rounded-3xl p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center bg-teal-500/20 text-teal-400">
                <BookOpen size={18} />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-sm font-medium text-teal-100">
                  {language === 'en' ? 'Download the Book' : 'Κατέβασε το βιβλίο'}
                </span>
                <span className="text-[12px] text-teal-300/90">
                  {language === 'en' ? 'Free · CC BY-NC-ND 4.0' : 'Δωρεάν · CC BY-NC-ND 4.0'}
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <a href={`/workbook_${language}.epub`} download
                 className="flex-1 text-center px-3 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-medium text-teal-100 transition-colors">
                EPUB · Kindle
              </a>
              <a href={`/workbook_${language}.pdf`} download
                 className="flex-1 text-center px-3 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-medium text-teal-100 transition-colors">
                {language === 'en' ? 'PDF · Print' : 'PDF · Εκτύπωση'}
              </a>
            </div>
            <a href={`/audio/mindfulness-guide-${language}.mp3`} download={`mindfulness-guide-${language}.mp3`}
               className="mt-2 flex items-center justify-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-medium text-teal-100 transition-colors">
              <Headphones size={13} aria-hidden="true" />
              {language === 'en' ? 'Audiobook · MP3 · about 2 hours' : 'Ακουστικό βιβλίο · MP3 · περίπου 2½ ώρες'}
            </a>
          </div>

          {/* Install: the page with the steps for every device, and the Microsoft Store */}
          <button 
            onClick={() => onNav('/install')}
            data-prefetch="/install"
            className="bg-teal-500/10 border border-teal-500/20 hover:bg-teal-500/20 rounded-3xl p-4 flex items-center justify-between transition-colors active:scale-[0.98]"
          >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center bg-teal-500/20 text-teal-400">
                  <Download size={18} />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-sm font-medium text-teal-100">
                    {language === 'en' ? 'Install the app' : 'Εγκατάσταση εφαρμογής'}
                  </span>
                  <span className="text-[12px] text-teal-300/90">
                    {language === 'en' ? 'Add to your home screen' : 'Προσθήκη στην αρχική οθόνη'}
                  </span>
                </div>
              </div>
            </button>
        </div>

        {/* Help now: always here, in plain sight. */}
        <p className="mt-auto px-6 pb-4 short:pb-2 text-center text-[13px] leading-relaxed short:leading-snug text-ink/70 [&_a]:text-ink/90 [&_a]:underline [&_a]:decoration-white/30 [&_a]:underline-offset-2">
          {language === 'el' ? (
            <>Αν χρειάζεσαι βοήθεια τώρα: <a href="tel:112">112</a> για κίνδυνο, <a href="tel:1018">1018</a> (Κλίμακα) ή <a href="tel:197">197</a>, όλο το 24ωρο.</>
          ) : (
            <>If you need help now: <a href="https://findahelpline.com" target="_blank" rel="noopener noreferrer">findahelpline.com</a> lists free helplines in your country. In danger, your local emergency number (<a href="tel:112">112</a> in Europe).</>
          )}
        </p>

        {/* Settings, About and the Sanctuary's sounds: each with its name under it. */}
        <div className="flex justify-center gap-7 items-start px-6 pt-5 short:pt-3 border-t border-white/[0.08] pb-[calc(1.25rem+env(safe-area-inset-bottom))] short:pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          {[
            { key: 'settings', to: '/settings', label: language === 'el' ? 'Ρυθμίσεις' : 'Settings', onClick: () => onNav('/settings'), icon: <Settings size={20} aria-hidden="true" /> },
            { key: 'about', to: '/about', label: language === 'el' ? 'Σχετικά' : 'About', onClick: () => onNav('/about'), icon: <Info size={20} aria-hidden="true" /> },
            // The sounds live in the Sanctuary: this opens it (it never plays anything by itself).
            // While one plays: «Ήχοι · παίζει», and it still opens the Sanctuary.
            { key: 'sounds', to: '/sanctuary', label: language === 'el' ? (soundOn ? 'Ήχοι · παίζει' : 'Ήχοι') : (soundOn ? 'Sounds · playing' : 'Sounds'), on: soundOn, onClick: () => onNav('/sanctuary'), icon: <Music size={20} aria-hidden="true" /> },
          ].map((b) => (
            <button
              key={b.key}
              type="button"
              onClick={b.onClick}
              data-prefetch={b.to}
              className="group flex flex-col items-center gap-1.5 min-w-[64px] text-zinc-300 hover:text-ink transition-colors"
            >
              <span className={`w-12 h-12 rounded-full flex items-center justify-center border transition-colors ${'on' in b && b.on ? 'bg-teal-500/15 border-teal-500/35 text-teal-200' : 'bg-white/5 group-hover:bg-white/10 border-white/5'}`}>
                {b.icon}
              </span>
              <span className={`text-[11px] whitespace-nowrap ${'on' in b && b.on ? 'text-teal-200/90' : 'text-ink/60 group-hover:text-ink/85'}`}>{b.label}</span>
            </button>
          ))}
        </div>
      </motion.div>
    </>
  );
}
