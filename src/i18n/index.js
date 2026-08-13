import en from './locales/en.js';
import es from './locales/es.js';
import { APP_CONFIG } from '../constants/config.js';

const dictionaries = {
  en,
  es
};

let currentLocale = APP_CONFIG.DEFAULT_LOCALE;

export function setLocale(locale) {
  if (dictionaries[locale]) {
    currentLocale = locale;
    document.documentElement.setAttribute('lang', locale);
    return true;
  }
  return false;
}

export function getLocale() {
  return currentLocale;
}

export function t(key, ...args) {
  const dict = dictionaries[currentLocale] || dictionaries.en;
  let val = dict[key] || dictionaries.en[key] || key;
  if (args.length > 0 && typeof val === 'string') {
    args.forEach((arg, index) => {
      val = val.replace(new RegExp(`\\{${index}\\}`, 'g'), String(arg));
    });
  }
  return val;
}

export default {
  t,
  setLocale,
  getLocale
};
