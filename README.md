# Figma Plugin Simulation — Auth + STT

This project simulates two Figma plugin tasks inside a small React/Vite app styled with Tailwind:

## How to Run

- `bun install`
- `bun run dev` to start the development server.

- `bun run build` to verify types and build the app.
- `bun run preview` to serve the built app.

## Task 1 — Fix Re‑Authentication Flow (Session Persistence)

Features implemented:

- Mock login that issues a token (`"abc123"`) and stores it in `localStorage` with a 12‑minute expiry.
- Auto‑login if a valid token exists on reopen/refresh.
- The UI shows an "expired" state and asks to re‑authenticate.
- Manual refresh button to renew the token.
- Automatic refresh scheduled 60 seconds before expiry.
- "Expire Token Now" button to simulate immediate expiry for testing.

### How this would work inside a real Figma plugin

- We can use OAuth popup in the UI side to obtain tokens.
- Transfer the token to the plugin via `postMessage`.
- Persist using `figma.clientStorage.setAsync('token', token)` (inside the plugin context) rather than `localStorage`.
- Refresh tokens with short TTLs(Time to Live), and expose "Re‑authenticate" UI when the token is invalid/expired.
- Never expose secrets in the UI; keep refresh via backend API where possible.

## Task 2 — Speech‑to‑Text (STT) Inside Plugin

Features implemented:

- Microphone button toggles different states: idle → listening → transcribing → done.
- Live transcription using the Web Speech API when available.
- Graceful fallback to mock transcription for now if the API isn’t supported. we can use a third party for fallback.
- Save transcription to `localStorage`,
- Export transcription as JSON.
- Visual feedback for each state and errors.

### Integrating with real Figma APIs

- UI runs in the plugin’s UI thread; We will use the Web Speech API where supported.
- For broader support or higher accuracy, we can integrate external APIs (e.g., OpenAI Whisper) via a backend or endpoint.
- We can Send transcription results to the plugin context via `postMessage` and persist with `figma.clientStorage`.
- For performance we can implement debounce UI updates, and manage long recordings with batching.
