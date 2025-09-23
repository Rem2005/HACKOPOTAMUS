// src/utils/i18n.ts

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// the translations
// (tip: move them in a JSON file and import them,
// or provide a getJSON function to fetch them from your server)
const resources = {
  en: {
    translation: {
      "welcome": "Welcome",
      "home_page": "Home Page",
      "login_page": "Login Page",
      "greeting": "Hello, {{name}}!",
    }
  },
  hi: {
    translation: {
      "welcome": "स्वागत है",
      "home_page": "मुख पृष्ठ",
      "login_page": "लॉग इन करें",
      "greeting": "नमस्ते, {{name}}!",
    }
  }
};

i18n
  .use(initReactI18next) // passes i18n down to react-i18next
  .init({
    resources,
    lng: "en", // default language
    fallbackLng: "en", // fallback language if translation not found
    interpolation: {
      escapeValue: false, // react already safes from xss
    }
  });

export default i18n;