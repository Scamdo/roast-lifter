# Roast Lifter

Your Hevy workouts, roasted. Connect Hevy, pick a doneness (Medium, Well Done or Burnt) and get a stack of
butcher's labels built from your real training data: days since leg day, the exercise you can't stop doing,
the plateau you've been living on. Save them or share them straight to your stories.

Built for Hevy Labs 2026, category: Funniest idea.

## How it works
- Sign in with Hevy (OAuth, read-only). We read workouts from the last 12 months and the exercise list.
- The numbers are calculated in your browser. The jokes come from a hand-written database of ~150 lines
  across 24 "cuts", picked to fit your data. No AI, no guessing: every number on a label is real.
- Nothing is stored. Your Hevy token sits in an encrypted cookie for up to an hour; "Sign out" deletes it.

The app speaks English and Polish (switch in the top right corner).

## For judges
1. Open the live link and press "Connect Hevy and roast me".
2. Approve access in Hevy. You come back to your labels.
3. Switch between Medium, Well Done and Burnt, press "Roast me again" for new lines, save or share any label.
No Hevy account handy? "Try it with demo data" shows a made-up lifter.

## Run it
- `npm install`, then `npm run dev` for the page (demo mode works without any keys), `npm test` for the tests.
- Deploy on Vercel. Set the variables from `.env.example`. In the Hevy developer portal, set the redirect URI to
  `https://<your-live-address>/api/callback` and pick read-only scopes: read-workout, read-exercise, read-profile.

Not affiliated with or endorsed by Hevy.
