# Roast Lifter - rules for AI coding agents

Entry for the Hevy Labs 2026 contest, category "Funniest idea". Deadline for submission: 16 January 2027.
The owner does not code: explain changes in plain language.

## What it is
A web app that reads a user's last 12 months of Hevy workouts (read-only, OAuth) and prints funny
"butcher's label" roast cards they can save or share. Three doneness levels: Medium (playful),
Well Done (savage), Burnt (no mercy). No AI: jokes are templates in `src/roasts.js`, numbers come from `src/stats.js`.

## Map
- `src/stats.js` - turns workouts into numbers. Every number on a card comes from here.
- `src/roasts.js` - the joke database ("cuts"), the picker and the closing verdict.
- `src/roasts.pl.js` - the Polish jokes, same cuts. `src/i18n.js` - every other text in English and Polish.
- `src/card.js` - draws a card on a 1080x1920 canvas (same image on screen and in the saved PNG).
- `src/main.js`, `index.html`, `src/style.css` - the page.
- `src/hevy.js` - loads data through our proxy. `src/demo.js` - made-up demo lifter.
- `api/*.js` - Vercel functions: OAuth login/callback/logout and a read-only proxy with an allow-list.
- `test/` - `npm test` must stay green.

## Rules
- Think before coding; ask when unsure. Minimum code. Touch only what the task needs.
- Never store user data on a server. The token lives only in an encrypted httpOnly cookie.
- Never send Hevy data to an AI service or anywhere else. Never commit secrets.
- Jokes: no jokes about body weight, looks, health conditions or identity. Habits, effort and ego are fair game.
- Every new joke cut or text needs both languages. Polish lines are written fresh, not translated, and gender-neutral.
- Every number in a joke must come from `stats`, never be written into the joke text.
- Design: butcher's counter world (paper pink, label white, meat-label red, sticker yellow;
  Big Shoulders Display + Archivo). Check every visual change on a phone-size screenshot before shipping.
- Use the Impeccable design skill (github.com/pbakaus/impeccable) and Modern Web Guidance
  (github.com/GoogleChrome/modern-web-guidance) for UI work. They are not vendored yet: install them
  into `.claude/skills/` when the owner approves.
- Contest rules: hevyapp.com/labs/rules. Judges must be able to log in with their own Hevy account.
