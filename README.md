# FixerHub

## Run locally

Use Node.js 20.9 or newer.

```sh
npm install
npm run dev
```

Open `http://localhost:3000`.

## Configure Firebase sign-in

1. Create a Firebase project and register a Web app.
2. Enable **Email/Password** in Firebase Authentication.
3. Copy `.env.example` to `.env.local` and fill in the Web app config values from Firebase.
4. Restart the Next.js development server.

Firebase Auth powers the login and sign-up screens. Service listings and booking
requests retain their existing behavior; bookings remain stored in the current
browser and are not synced to Firebase.

## Production

```sh
npm run build
npm start
```
