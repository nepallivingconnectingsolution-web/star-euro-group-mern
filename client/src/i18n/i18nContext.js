import { createContext, useContext } from 'react';
import { pick, t } from './engine';

/* the language the page is shown in, and the functions that read translated text */
export const I18nContext = createContext({
  lang: 'en',
  dir: 'ltr',
  languages: [],
  countryIso: '',
  setLanguage: () => {},
  pick,
  t,
});

export const useI18n = () => useContext(I18nContext);
