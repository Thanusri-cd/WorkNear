# WorkNear — React + Vite + Tailwind

WorkNear is a responsive frontend prototype built with React, Vite and Tailwind CSS. It includes sample pages, animated components (Framer Motion), routing, and a basic Firebase integration stub.

## Features
- Responsive mobile-first UI
- Tailwind CSS with dark mode support
- Framer Motion animations
- React Router DOM for routing
- Lucide icons
- Placeholder Firebase setup (replace env values)

## Local development

Install deps and start dev server:

```bash
cd project1
npm install
npm run dev
```

## Environment / Firebase

Create a Firebase project and set config values in a `.env` file at the project root (see `.env.example`):

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

## Deploying

- GitHub Pages / Vercel: build with `npm run build` and deploy the `dist` folder. Vercel auto-detects Vite and will handle build automatically.

- Vercel: push to GitHub and import the repo in Vercel. Add the `VITE_FIREBASE_*` env vars in Vercel project settings.

## Notes

This is a frontend prototype; production must secure Firebase rules and implement server-side APIs for bookings and payments.
