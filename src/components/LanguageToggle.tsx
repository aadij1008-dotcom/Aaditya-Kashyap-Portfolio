import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Languages } from 'lucide-react';

const GERMAN_CV_URL = './Aaditya_Kashyap_Lebenslauf_DE.html';
const LANGUAGE_KEY = 'portfolio-language';

type TranslateWindow = Window & {
  google?: {
    translate?: {
      TranslateElement: new (
        options: { pageLanguage: string; includedLanguages: string; autoDisplay: boolean },
        elementId: string
      ) => unknown;
    };
  };
  googleTranslateElementInit?: () => void;
};

export default function LanguageToggle() {
  const [isGerman, setIsGerman] = useState(false);

  useEffect(() => {
    const storedLanguage = window.localStorage.getItem(LANGUAGE_KEY);
    setIsGerman(storedLanguage === 'de');

    const translateWindow = window as TranslateWindow;
    translateWindow.googleTranslateElementInit = () => {
      const TranslateElement = translateWindow.google?.translate?.TranslateElement;
      if (TranslateElement) {
        new TranslateElement(
          { pageLanguage: 'en', includedLanguages: 'de', autoDisplay: false },
          'google_translate_element'
        );
      }
    };

    if (!document.querySelector('script[data-google-translate]')) {
      const script = document.createElement('script');
      script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      script.dataset.googleTranslate = 'true';
      document.head.appendChild(script);
    } else if (translateWindow.google?.translate?.TranslateElement) {
      translateWindow.googleTranslateElementInit();
    }
  }, []);

  const switchLanguage = () => {
    const nextLanguage = isGerman ? 'en' : 'de';
    window.localStorage.setItem(LANGUAGE_KEY, nextLanguage);
    document.cookie = nextLanguage === 'de'
      ? 'googtrans=/en/de; path=/; SameSite=Lax'
      : 'googtrans=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';
    setIsGerman(nextLanguage === 'de');
    window.location.reload();
  };

  // Render directly under body so page layout or Google Translate wrappers cannot
  // turn the fixed-position controls into scrollable/relatively positioned content.
  return createPortal(
    <div
      className="fixed top-20 right-4 z-40 flex flex-col items-end gap-2 sm:right-6"
      style={{
        position: 'fixed',
        top: 'max(5rem, env(safe-area-inset-top))',
        right: 'max(1rem, env(safe-area-inset-right))',
        zIndex: 9999,
      }}
    >
      <div id="google_translate_element" className="sr-only" aria-hidden="true" />
      <button
        type="button"
        onClick={switchLanguage}
        aria-label={isGerman ? 'Show portfolio in English' : 'Portfolio auf Deutsch anzeigen'}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-cyan-400/40 bg-[#0B1221]/95 px-4 py-2.5 text-sm font-semibold text-white shadow-lg backdrop-blur-md transition-colors hover:border-cyan-300 hover:bg-slate-900"
      >
        <Languages className="h-4 w-4 text-cyan-300" aria-hidden="true" />
        {isGerman ? 'English' : 'Deutsch anzeigen'}
      </button>
      <a
        href={GERMAN_CV_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-10 items-center rounded-lg border border-slate-700 bg-[#0B1221]/95 px-3.5 py-2 text-xs font-semibold text-slate-200 shadow-lg backdrop-blur-md transition-colors hover:border-cyan-400/50 hover:text-white"
      >
        Lebenslauf auf Deutsch
      </a>
    </div>,
    document.body,
  );
}
