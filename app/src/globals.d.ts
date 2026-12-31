/** מספר הגרסה, מוזרק בבנייה (vite.config.ts) */
declare const __APP_VERSION__: string
/** פרטי Firebase הציבוריים מתוך google-services.json, או null כשאין קובץ אמיתי */
declare const __FIREBASE_CONFIG__: { apiKey: string; authDomain: string; projectId: string } | null
