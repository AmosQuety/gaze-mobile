# Progress

Last updated: 2026-12-27

## Now
Photos screen built on branch `feat/profile-photos`: add up to 5, make one the main photo, remove. Home shows the main
photo. Needs the backend's `feat/profile-photos` branch.

## Next
1. Try the app on an Android build with `npx expo run:android`.
2. Try photo uploads on a phone build (the picker and upload differ from the web).
3. Discover: show other people's profiles.

## Done recently
- 2026-12-27: photos screen and main photo on Home.
- 2026-12-26: profile setup, a real Home screen, light theme everywhere; 27 tests.
- 2026-12-26: AuthHub sign-in with PKCE (13a6e7a). Works with the real AuthHub on the web.

## Open questions / blockers
- Choices for gender, who to meet and goals are first suggestions (`constants/profile-options.ts`). Confirm before real users.
- The distance is saved but does nothing until the app knows a location.
- Not tried yet on any phone or emulator.

## Context to remember
- Android and iOS need a development build; Expo Go cannot open `gaze://` links.
- On the web, tokens stay in memory on purpose, so a reload signs the user out.
- The screens have only light colours, so dark mode is off on purpose.
- The live AuthHub accepts `http://localhost:8081` through `ALLOWED_ORIGINS` on Render.
