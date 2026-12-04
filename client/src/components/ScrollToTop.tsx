import React, { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const ScrollToTop: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const { isBn } = useLanguage();

  useEffect(() => {
    const handleScroll = () => {
      // Show button after scrolling down 240px
      if (window.scrollY > 240) {
        setVisible(true);
      } else {
        setVisible(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    // Initial check
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label={isBn ? 'উপরে যান' : 'Scroll to top'}
      title={isBn ? 'উপরে যান' : 'Scroll to top'}
      className={`fixed bottom-6 right-6 z-40 sm:bottom-8 sm:right-8 w-11 h-11 sm:w-12 sm:h-12 rounded-[14px] flex items-center justify-center cursor-pointer transition-all duration-300 ease-out select-none shadow-md ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-4 pointer-events-none'
      } bg-[#222222] hover:bg-black text-white hover:-translate-y-1 active:translate-y-0 active:scale-95 border border-[#333333]/30 dark:border-[#212B3B] dark:bg-[#121822] dark:hover:bg-[#18212F] dark:hover:border-[#06B6D4]/60`}
    >
      <ArrowUp className="w-5 h-5 text-white" strokeWidth={2.2} />
    </button>
  );
};
