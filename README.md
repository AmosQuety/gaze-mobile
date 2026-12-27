# Gaze mobile app

The Gaze app for Android, iOS and the web. Expo SDK 54, React Native and TypeScript. The API is in
`../../quarkus/gaze-backend`.

## Set up sign-in (once)

Sign-in goes through AuthHub, so the app must be registered there.

1. In the AuthHub developer portal, create a client:
   - **Type:** public (not confidential). An installed app cannot keep a secret.
   - **Redirect URIs:** `gaze://auth/callback` for phones, and `http://localhost:8081/auth/callback` for the web.
2. Copy `.env.example` to `.env` and put the client ID that AuthHub generated in `EXPO_PUBLIC_AUTH_HUB_CLIENT_ID`.

## Run it

Start the backend first (see its README), then:

```bash
npm install
npm run web                 # in the browser
npx expo run:android        # on an Android emulator or phone
```

Use `npx expo run:android`, not Expo Go: `gaze://` links open only an installed build of this app.

On a phone or emulator, `localhost` is the phone itself. Run `adb reverse tcp:8080 tcp:8080`, or set
`EXPO_PUBLIC_API_BASE_URL` to your computer's address.

```bash
npm test
npm run typecheck
npm run lint
```

## How sign-in works

| File | Job |
|---|---|
| `lib/auth.ts` | Talks to AuthHub: sign in, refresh, end the session |
| `lib/auth-prompt.ts` | Opens AuthHub in a browser sheet on phones |
| `lib/auth-prompt.web.ts` | On the web, moves the whole page to AuthHub and reads the answer on return |
| `lib/token-storage.ts` | Keeps tokens in the phone's Keychain or Keystore |
| `lib/token-storage.web.ts` | On the web, tokens stay in memory only, so a page reload signs you out |
| `store/auth-store.ts` | Who is signed in, and one shared refresh at a time |
| `lib/api.ts` | `callApi()` adds the token to every Gaze request |
| `app/_layout.tsx` | Shows private screens only to signed-in users |

1. The app opens AuthHub in the browser with a PKCE challenge, which is a hash of a secret made for this one sign-in.
2. AuthHub sends back a short-lived code. The app exchanges the code and the original secret for tokens, so a stolen
   code is useless on its own.
3. The access token lasts 15 minutes. `getAccessToken()` renews it shortly before it expires.
4. AuthHub replaces the refresh token at each renewal and ends the session if an old one is used. That is why all
   requests share one refresh: always get tokens through `getAccessToken()`.

The web version does not use a popup, because AuthHub's `Cross-Origin-Opener-Policy` header cuts popups off from the page
that opened them.

Known limit: iOS keeps Keychain data after an app is deleted, so reinstalling within 7 days without having signed out
restores the session.

To call the API from a screen, copy `hooks/use-my-profile.ts`.

## How profile setup works

People without a finished profile are sent from Home to `app/profile-setup`: about you, who to meet, place, bio.

- Each step saves its own answers, so leaving and coming back continues at the first unfinished step.
- `lib/profile.ts` holds the rules (step order, age 18, date checks). The API checks them again.
- `constants/profile-options.ts` holds the choices, such as genders and goals.
- To add a step, add its name to `SETUP_STEPS`, a rule to `firstUnfinishedStep()` and a screen that copies `place.tsx`.

## How photos work

`app/photos.tsx`, opened from Home, adds up to 5 photos. `lib/photos.ts` asks the API to sign one upload, sends the
file straight to Cloudinary, then gives the API Cloudinary's proof of the upload. `lib/photo-file.ts` and
`lib/photo-file.web.ts` turn the picked photo into what each platform's upload needs. The first photo is the main one, and
Home shows it.
