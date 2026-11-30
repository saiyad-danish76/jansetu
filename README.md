# JanSetu

Citizen problem reporting and local development transparency platform. One Next.js app (frontend and API together), MongoDB Atlas for data, Cloudinary for photos and videos, Leaflet and OpenStreetMap for maps. It is an independent citizen platform and not an official government app.

## Run on your laptop

1. Install Node.js 18 or newer.
2. Open a terminal in this folder and run `npm install`.
3. Copy `.env.example` to `.env.local` and fill in the values (MongoDB, Cloudinary, JWT secret, seed key).
4. Run `npm run dev` and open http://localhost:3000
5. Load demo data once by opening `http://localhost:3000/api/seed?key=YOUR_SEED_KEY` in the browser.

Demo logins (password for all: `Demo@123`):

- citizen@jansetu.test
- official@jansetu.test
- admin@jansetu.test

## Deploy

1. Push this folder to a GitHub repository (`.env.local` is ignored by git, never upload it).
2. On vercel.com choose Add New Project, import the repository.
3. In Environment Variables add: `MONGODB_URI`, `JWT_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `SEED_KEY`.
4. Deploy. Then open `https://YOUR-SITE.vercel.app/api/seed?key=YOUR_SEED_KEY` once to load demo data.
5. In MongoDB Atlas, Network Access, allow `0.0.0.0/0` so Vercel can connect.

## Install on phone

Open the site in Chrome on Android, tap the menu, then Add to Home Screen (or Install app). It opens full screen like an app.

## Notes

- `/api/seed` resets complaints, news, works and emergency contacts. Do not run it after real use.
- Demo data (works, funds, contractors) is sample data for presentation only.
