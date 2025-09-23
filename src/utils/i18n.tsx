import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// the translations
const resources = {
  en: {
    translation: {
      "welcome": "Welcome",
      "home_page": "Home Page",
      "login_page": "Login Page",
      "signup_page": "Sign Up",
      "greeting": "Hello, {{name}}!",
      "resources_loading": "Loading resources...",
      "resources_title": "Resources",
      "resources_none_available": "No resources available.",
      "view_resource_link": "View Resource",
      "login_button": "Login",
      "signup_button": "Sign Up",
      "already_have_account": "Already have an account?",
      "dont_have_account": "Don't have an account?",
    }
  },
  hi: {
    translation: {
      "welcome": "स्वागत है",
      "home_page": "मुख पृष्ठ",
      "login_page": "लॉग इन करें",
      "signup_page": "साइन अप करें",
      "greeting": "नमस्ते, {{name}}!",
      "resources_loading": "संसाधन लोड हो रहे हैं...",
      "resources_title": "संसाधन",
      "resources_none_available": "कोई संसाधन उपलब्ध नहीं है।",
      "view_resource_link": "संसाधन देखें",
      "login_button": "लॉग इन करें",
      "signup_button": "साइन अप करें",
      "already_have_account": "पहले से ही एक खाता है?",
      "dont_have_account": "खाता नहीं है?",
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: "en", // default language
    fallbackLng: "en", // fallback language if translation not found
    interpolation: {
      escapeValue: false,
    }
  });

export default i18n;