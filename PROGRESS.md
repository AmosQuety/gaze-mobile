# Progress

Last updated: 2026-12-26 22:00

## Now
AuthHub sign-in is built and tested on the web with a stand-in AuthHub. Waiting for the app to be registered in the real AuthHub.

## Next
1. Register the client in AuthHub, set `EXPO_PUBLIC_AUTH_HUB_CLIENT_ID` in `.env` and try a real sign-in (see README).
2. Try it on an Android build with `npx expo run:android`.
3. Profile setup screens using `PATCH /api/v1/profiles/me`.

## Done recently
- 2026-12-26: real AuthHub sign-in with PKCE, secure token storage, refresh, sign-out and private screens; 11 tests.
- 2026-12-26: moved from `dev/Gaze/mobile`; renamed Romatic to Gaze (d02a5ea).

## Open questions / blockers
- Not tried yet: the real AuthHub, and any phone or emulator.

## Context to remember
- Android and iOS need a development build; Expo Go cannot open `gaze://` links.
- On the web, tokens stay in memory on purpose, so a reload signs the user out.
