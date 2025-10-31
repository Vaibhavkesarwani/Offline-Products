# Offline Products Monorepo

Apps:
- backend: Express + MongoDB + Expo Push API
- web-admin: React (Vite) admin panel
- mobile-app: Expo React Native app with SQLite, Expo push, background sync

Setup summary:
1) Backend
- Copy backend/.env.example to backend/.env and set values (Mongo, CLIENT_ORIGIN).
- `cd backend && npm install && npm run dev`

2) Web Admin
- `cd web-admin && npm install && npm run dev`

3) Mobile App (Expo)
- Set `easProjectId` in mobile-app/app.json under expo.extra (required to get Expo push tokens on device builds).
- `cd mobile-app && npm install && npx expo start`

Push flow: When a product is downloaded, the device registers its Expo push token and subscribes to that product ID. On create/update/delete, backend finds subscribed devices and sends Expo data notifications including `{ productId, event, updatedAt }`. The app receives the push and syncs that product to SQLite.
