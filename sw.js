// MiaLia - שירות הרקע של האפליקציה (29.11.2026).
// בכוונה בלי שמירה במטמון: מחירים ודילים משתנים כל יום, אז תמיד נטען מהאתר עצמו.
// הקובץ קיים כדי שהדפדפן יציע להתקין את האתר כאפליקציה.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
