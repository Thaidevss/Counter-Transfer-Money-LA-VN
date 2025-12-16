// import { createI18n } from 'vue-i18n'
// import en from './locales/en.json'

// const i18n = createI18n({
//   legacy: false,
//   locale: 'en',
//   fallbackLocale: 'en',
//   messages: {
//     en
//   }
// })

// export default i18n


import { createI18n } from 'vue-i18n'
import en from './locales/en.json'
import vn from './locales/vn.json'

const savedLang = localStorage.getItem('language') || 'en'
const validLang = ['en', 'vn'].includes(savedLang) ? savedLang : 'en'

const i18n = createI18n({
  legacy: false,
  locale: validLang,
  fallbackLocale: 'en',
  messages: {
    en,
    vn
  },
  datetimeFormats: {
    'en': {
      short: {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      }
    },
    'vn': {
      short: {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      }
    }
  }
})

export default i18n