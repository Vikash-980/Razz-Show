# Razz-Show

Movie ticket booking application with a React/Vite frontend and an Express/MongoDB backend.

## Local development

1. Install dependencies in both `client` and `server`:

   ```powershell
   cd client
   npm install
   Copy-Item .env.example .env
   npm run dev
   ```

   In another terminal:

   ```powershell
   cd server
   npm install
   Copy-Item .env.example .env
   npm run dev
   ```

2. Fill in the required values in each `.env` file. The example files contain placeholders/defaults only, never real credentials.

## Deployment

- **Backend on Render:** create a Node web service with `server` as the root directory, `npm ci` as the build command, and `npm start` as the start command. Add the server variables from `server/.env.example` in Render's environment settings. Render supplies `PORT`.
- **Frontend on Vercel:** import the repository with `client` as the root directory. Set the `VITE_*` variables from `client/.env.example`; set `VITE_BASE_URL` to the deployed backend URL. The Vercel rewrite configuration is in `client/vercel.json`.

Never commit `.env` files or put server secrets in frontend `VITE_*` variables.
