import MotionGate from './MotionGate';
import { useAccessibility } from '../hooks/useAccessibility';
import React, { useEffect, useRef, useState } from 'react';
import GravityThoughts, { SCENES as GRAVITY_SCENES } from './animations/GravityThoughts';
import ChapterFilm from './animations/ChapterFilm';
import { GRAVITY_FILM } from '../lib/film';
import InnerTouch from './animations/InnerTouch';
import AttentionBeam from './animations/AttentionBeam';
import OpenAwareness from './animations/OpenAwareness';
import MindfulSwaying from './animations/MindfulSwaying';
import Journey from './animations/Journey';
import CameraAnimation from './CameraAnimation';
import SamathaAnimation from './SamathaAnimation';
import VoicedFrame from './VoicedFrame';
import { Maximize2, X, Play } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useLanguage } from '../hooks/useLanguage';
import { watchFrame } from '../lib/frameInBand';

interface InteractiveRendererProps {
  id: string;
  asModal?: boolean;
}

export default function InteractiveRenderer({ id, asModal }: InteractiveRendererProps) {
    const { reduceMotion } = useAccessibility();
  

  const [isOpen, setIsOpen] = useState(!asModal);
  const { language } = useLanguage();
  // In a page, the window says when it is down where the "Listen" button floats.
  const frameRef = useRef<HTMLDivElement>(null);
  useEffect(() => (asModal || !frameRef.current ? undefined : watchFrame(frameRef.current)), [asModal]);

  // Map other IDs to existing or newly created HTML files in /animations/
  const htmlMap: Record<string, string> = {
    'attention_dispersion': 'racing_mind.html', // Chapter 3's sensory overload is the racing mind
    'racing_mind': 'racing_mind.html',
  };

  const renderContent = () => {
    if (id === 'gravity_thoughts') return (
      <ChapterFilm film={GRAVITY_FILM} scenes={GRAVITY_SCENES} label={{ el: 'Βαρύτητα και σκέψεις', en: 'Gravity and thoughts' }}>
        <GravityThoughts />
      </ChapterFilm>
    );
    if (id === 'eswterikhafh' || id === 'inner_touch') return <InnerTouch />;
    if (id === 'three_attention') return <AttentionBeam />;
    if (id === 'openawareness' || id === 'open_awareness') return <OpenAwareness />;
    if (id === 'metronomos') return <MindfulSwaying />;
    if (id === 'journey') return <Journey />;
    if (id === 'camera_exercise') return <CameraAnimation mode="camera" bare />;
    if (id === 'samatha_attention') return <SamathaAnimation bare />;
    if (id === 'camera_hero') return <CameraAnimation mode="hero" bare />;

    const fileName = htmlMap[id] || `${id}.html`;
    const src = `/animations/${fileName}?lang=${language}`;
    const frameTitle = language === 'en' ? 'Chapter animation' : 'Κινούμενη εικόνα του κεφαλαίου';
    // The racing mind (Chapter 3's overload and Chapter 5): with a voice.
    if (fileName === 'racing_mind.html') return <MotionGate><VoicedFrame src={src} title={frameTitle} voiceId="racingmind" /></MotionGate>;

    return (
      <MotionGate>
      <iframe 
        src={src} 
        className="absolute inset-0 w-full h-full border-0"
        title={frameTitle}
        sandbox="allow-scripts allow-same-origin"
        loading="lazy"
      />
      </MotionGate>
    );
  };

  if (asModal && !isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="card-relief w-full h-32 md:h-48 hover:brightness-110 transition-[filter] rounded-2xl group flex flex-col items-center justify-center gap-3 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-teal-500/[0.05] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="w-12 h-12 rounded-full border border-teal-500/20 bg-teal-500/10 flex items-center justify-center text-teal-400 group-hover:scale-110 transition-transform">
          <Play size={20} className="ml-1" />
        </div>
        <span className="text-[13px] font-medium text-ink/65 group-hover:text-teal-400 font-sans transition-colors">
          {language === 'en' ? 'Open the animation' : 'Άνοιγμα της κινούμενης εικόνας'}
        </span>
      </button>
    );
  }

  const content = (
    // In the page: the shared window (.anim-frame); the animation fills it.
    <div ref={frameRef} className={asModal ? 'relative w-full h-[100dvh] bg-[var(--color-stage)] overflow-hidden border border-white/5 shadow-2xl' : 'anim-frame'}>
      {asModal && (
        <button aria-label={language === 'en' ? 'Close' : 'Κλείσιμο'} 
          onClick={() => setIsOpen(false)}
          className="absolute top-6 right-6 z-50 w-10 h-10 rounded-full bg-black/50 backdrop-blur-md border border-white/10 flex items-center justify-center text-ink/80 hover:text-ink hover:bg-white/10 transition-colors"
        >
          <X size={20} />
        </button>
      )}
      {renderContent()}
    </div>
  );

  if (asModal) {
    return (
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[10000] flex items-center justify-center md:p-6">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#0f1117]/95 backdrop-blur-xl"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={reduceMotion ? { duration: 0.01 } : { duration: 0.4, ease: "easeOut" }}
              className="relative w-full h-full md:h-auto flex items-center justify-center"
            >
              {content}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    );
  }

  return <div className="my-10">{content}</div>;
}
