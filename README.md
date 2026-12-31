# תיאוריה בדרך

אפליקציית לימוד תיאוריה לנהיגה (רכב פרטי) בעברית: שאלה אחת בכל פעם, הסבר קצר אחרי כל תשובה, סימולציה של 30 שאלות ומד מוכנות.
React + TypeScript + Vite, עטוף ב-Capacitor ל-Android, ועובד גם כ-PWA בדפדפן. קוד האפליקציה נמצא ב-`app`.

> המאגר מבוסס על גרסת 2021. חוקי מלווה ומהירות צריך לוודא מול משרד התחבורה.

## הרצה

נדרש Node 24.

```bash
cd app
npm ci
npm run dev            # פיתוח בדפדפן. כולל כפתור "כניסת פיתוח" שלא קיים בגרסה הבנויה
npm test               # בדיקות
npm run build          # ולידציית מאגר, בדיקת טיפוסים ובנייה אל app/dist
npm run check:images   # מוריד את כל התמונות מ-gov.il ומדפיס אילו לא נטענות
npm run sync:data      # מעתיק questions_enriched.json מעודכן מהתיקייה הראשית
```

בניית APK במחשב (Android Studio ו-JDK 21): ‏`npm run android` ואז `./gradlew assembleDebug` מתוך `app/android`.

## הגדרת התחברות Google (פעם אחת)

ההתחברות עוברת דרך Firebase Authentication, במסלול החינמי.

1. ב-[Firebase Console](https://console.firebase.google.com) ליצור פרויקט חדש.
2. ‏**Authentication ← Sign-in method ← Google**: להפעיל ולשמור. להשאיר רק את Google פעיל.
3. ‏**Project settings ← Add app ← Android**, ולמלא:
   - Package name: `com.drivingquestions.theory`
   - SHA-1: `F1:7E:4D:D2:5E:00:7B:F6:94:40:7C:12:68:CC:AD:8E:99:D8:B5:4D`
4. להוריד את `google-services.json` (אחרי שלב 2, כדי שה-Client ID יהיה בתוכו).
5. ב-GitHub: ‏**Settings ← Secrets and variables ← Actions ← New repository secret**. שם: `GOOGLE_SERVICES_JSON`, ערך: כל תוכן הקובץ.

להרצה מקומית שמים את הקובץ גם ב-`app/android/app/google-services.json`. הוא לא נכנס ל-git.

**Client ID ו-Redirect URI:** ‏Firebase יוצר את שניהם לבד. ה-Client ID נמצא בתוך `google-services.json`, וה-Redirect URI של גרסת הדפדפן הוא `https://<project-id>.firebaseapp.com/__/auth/handler`. ב-Android ההתחברות נעשית בחלון של המערכת, בלי דפדפן, ולכן אין צורך ב-Deep Link; הזיהוי הוא לפי שם החבילה וה-SHA-1.

**מי מורשה:** הרשימה נמצאת רק ב-`app/src/auth/allowlist.ts`, כ-SHA-256 של הכתובות כי המאגר ציבורי. להוספה: `node scripts/hash-email.mjs name@gmail.com` ולהדביק את התוצאה. כל חשבון אחר מנותק מיד.

## הפצת APK

- **Actions ← Build APK ← Run workflow** בונה ומפרסם גרסה `v1.0.<מספר>` ב-Releases, או
- דחיפת tag:‏ `git tag v1.1.0 && git push origin v1.1.0`.

בטלפון: להוריד את `app-debug.apk` מ-Releases, לפתוח ולאשר התקנה ממקור לא ידוע. גרסה חדשה מותקנת מעל הקודמת וההתקדמות נשמרת.

**גיבוי PWA:** להעלות את `app/dist` לכל אחסון סטטי, להוסיף את הדומיין ב-Firebase תחת **Authentication ← Settings ← Authorized domains**, ובטלפון לבחור "הוספה למסך הבית".

## 5 בדיקות לפני שימוש

- [ ] **התחברות:** חשבון מורשה נכנס. חשבון אחר מקבל הודעת חסימה ומנותק.
- [ ] **תמונות:** ב"תרגול לפי נושא" לבחור "שאלות עם תמונה". התמונה נטענת ונפתחת בהקשה. במצב טיסה מופיעים "התמונה לא נטענה", "נסה שוב" ו"דלג", ואפשר להמשיך.
- [ ] **סימולציה:** 30 שאלות עם שעון של 40 דקות. סגירת האפליקציה באמצע לא מוחקת אותה, ובסוף יש ציון ורשימת טעויות עם הסבר.
- [ ] **שמירה ומד מוכנות:** לענות על כמה שאלות, לסגור ולפתוח. המונה, הטעויות והרצף נשמרו.
- [ ] **ייצוא ואיפוס:** ייצוא JSON ו-CSV יוצר קובץ. איפוס מבקש אישור ומחזיר את המונה ל-0.

## מה חסר במאגר המקורי

לשאלות 516, 550 ו-1210 אין תמונה במקור ואי אפשר לענות עליהן בלעדיה, ולכן הן לא מוצגות. שאר 1,270 השאלות פעילות.
