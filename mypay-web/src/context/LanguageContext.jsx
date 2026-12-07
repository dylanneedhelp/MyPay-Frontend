import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { vi } from '../locales/vi';
import { en } from '../locales/en';

const LanguageContext = createContext();

const dictionaries = { vi, en };

export const LanguageProvider = ({ children }) => {
  const [language, setLanguageState] = useState(() => {
    try {
      const savedLang = localStorage.getItem('mypay_language');
      return savedLang === 'en' ? 'en' : 'vi';
    } catch {
      return 'vi';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('mypay_language', language);
    } catch (e) {
      console.warn('Cannot write language to localStorage', e);
    }
  }, [language]);

  const setLanguage = (newLang) => {
    if (newLang === 'vi' || newLang === 'en') {
      setLanguageState(newLang);
    }
  };

  const toggleLanguage = () => {
    setLanguageState((prev) => (prev === 'vi' ? 'en' : 'vi'));
  };

  // Hàm dịch lookup theo cú pháp chấm: t('nav.dashboard', 'Tổng quan')
  const t = useCallback(
    (keyPath, fallback = '') => {
      if (!keyPath) return fallback;
      const dict = dictionaries[language] || dictionaries.vi;
      const parts = keyPath.split('.');
      let current = dict;
      for (const p of parts) {
        if (current && typeof current === 'object' && p in current) {
          current = current[p];
        } else {
          return fallback || keyPath;
        }
      }
      return typeof current === 'string' ? current : fallback || keyPath;
    },
    [language]
  );

  return (
    <LanguageContext.Provider value={{ language, isEn: language === 'en', setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
