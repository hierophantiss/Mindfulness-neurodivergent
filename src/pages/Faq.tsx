import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { KNOWLEDGE_FAQ } from '../data/faq';
import { useLanguage } from '../hooks/useLanguage';
import { CHAPTER_TITLES } from '../data/chapterTitles';

// The names of the pages an answer can point to.
const PAGE_NAME: Record<string, { el: string; en: string }> = {
  '/methodology': { el: 'Επιστημονική Θεμελίωση', en: 'Evidence & Methodology' },
  '/practice?category=movement': { el: 'Κίνηση και Τάι Τσι', en: 'Movement and Tai Chi' },
};

export default function Faq() {
  const navigate = useNavigate();
  const { language } = useLanguage();

  return (
    <div className="flex flex-col flex-1 bg-transparent -mx-4 -mt-4 -mb-8 px-4 pt-4 pb-12 md:-mx-8 md:-mt-8 md:-mb-8 md:px-8 md:pt-8 md:pb-12 overflow-y-auto w-full">
      
      <div className="mb-8">
        <PageHeader
          size="sub"
          back={() => {
            if (window.history.length > 2) navigate(-1);
            else navigate('/');
          }}
          title={language === 'el' ? 'Συχνές Ερωτήσεις' : 'Frequently asked questions'}
        />
      </div>

      <div className="space-y-8 max-w-2xl mx-auto w-full">
        {Object.keys(KNOWLEDGE_FAQ).map(chapter => {
          const faqs = KNOWLEDGE_FAQ[parseInt(chapter)][language === 'en' ? 'en' : 'el'];
          if (!faqs || faqs.length === 0) return null;
          
          return (
            <div key={chapter} className="mb-10 w-full">
              <h2 className="font-medium text-[13px] text-teal-400 mb-5 px-2 flex items-center gap-3">
                <span className="w-6 h-px bg-teal-800/50"></span>
                {/* The chapter's name too: a question is found by its subject, not by a number.
                    Group 0 is not a chapter: the questions about the method and the app. */}
                {chapter === '0'
                  ? (language === 'el' ? 'Για τη μέθοδο και την εφαρμογή' : 'About the method and the app')
                  : <>
                      {language === 'el' ? `Κεφάλαιο ${chapter}` : `Chapter ${chapter}`}
                      {CHAPTER_TITLES[language === 'en' ? 'en' : 'el'][Number(chapter)] ? ` · ${CHAPTER_TITLES[language === 'en' ? 'en' : 'el'][Number(chapter)]}` : ''}
                    </>}
                <span className="flex-1 h-px bg-zinc-800/50"></span>
              </h2>
              <div className="space-y-4 w-full">
                {faqs.map((faq, idx) => (
                  <details key={idx} className="card-relief rounded-2xl p-5 md:p-6 group transition-all duration-300 w-full outline-none [&_summary::-webkit-details-marker]:hidden">
                    <summary className="font-medium cursor-pointer focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-teal-400 list-none flex justify-between items-center text-base md:text-lg text-ink group-open:text-teal-100 transition-colors w-full">
                      <span className="pr-6 leading-snug">{faq.q}</span>
                      <span className="text-teal-500/80 group-open:rotate-180 transition-transform duration-500 shrink-0 w-8 h-8 rounded-full bg-zinc-950/50 flex items-center justify-center border border-white/5">↓</span>
                    </summary>
                    <div className="mt-5 pt-5 border-t border-zinc-800/60 text-[15px] md:text-base leading-relaxed text-zinc-200/90 whitespace-pre-wrap">
                      {faq.a}
                      {faq.relatedPage && (
                        <Link to={faq.relatedPage} className="flex items-center w-fit min-h-[44px] mt-2 whitespace-normal text-sign-gold hover:brightness-110 transition-[filter]">
                          {PAGE_NAME[faq.relatedPage]?.[language === 'en' ? 'en' : 'el'] ?? faq.relatedPage} →
                        </Link>
                      )}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      
    </div>
  );
}
