# PRERNAVERSE

An interactive portfolio where a 3D presenter, Prerna, answers questions and walks visitors through my work. Ask by typing, tapping a prompt, or using the mic, and she replies with voice, facial animation and lip-sync.

I'm a web development intern. I build Next.js projects with AI tools (planning in ChatGPT, building and debugging in Cursor), and this site is built to show that work, not just describe it.

**Live demo: [prernaverse.vercel.app](https://prernaverse.vercel.app)**

![PRERNAVERSE home screen with the 3D presenter and the Ask Prerna panel](docs/screenshot.png)

## What it does

- **3D presenter.** A rigged humanoid rendered with Three.js through React Three Fiber, with idle motion, gestures, expressions and lip-sync driven by the audio.
- **Recorded answers for known questions.** Questions about me, my work or this site route through an intent matcher to pre-recorded voice lines with captions. This is fast and costs nothing to run.
- **Live voice for new questions.** Anything the matcher doesn't know goes to Gemini for a short answer, which ElevenLabs then speaks. If the keys are missing or the quota is used up, the site falls back to recorded lines.
- **Project presentation.** The presenter walks through Aakruti, an e-commerce web app (browse, product, cart, orders), with a slide view that fits desktop and short mobile screens.
- **Contact form.** Messages are validated on the server and emailed through Resend.
- **Light and dark themes**, a mobile layout, and a fallback where the Ask Prerna panel still works when WebGL is unavailable.

## Tech stack

| Area | Tools |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling and motion | Tailwind CSS 4, Framer Motion |
| 3D | Three.js, React Three Fiber, drei |
| State | Zustand |
| AI and voice | Google Gemini (text), ElevenLabs (speech), Web Speech API (mic input) |
| Email | Resend |
| Testing | Playwright (end to end), Node test runner (unit) |

## Engineering notes

- **Intent routing.** A small scored matcher normalises spelling, including US and British variants like "analyze" and "analyse", and picks a recorded response. It has unit tests.
- **Abuse protection.** Both API routes are rate limited per visitor and site-wide, so a public deployment can't drain the Gemini or ElevenLabs free quota. The limits are configurable, and blocked requests never reach the paid services.
- **Request guards.** Both POST routes accept only same-site requests, cap body size, and keep provider error text in the server log. The contact form also has a hidden honeypot field and a minimum fill time, and the Gemini key is sent in a header rather than the URL.
- **Graceful degradation.** Missing keys, exhausted quota or no WebGL each fall back to a working experience instead of an error.
- **Input validation.** The server checks length and format on both API routes before doing any work.
- **Tests.** End-to-end tests cover the homepage, navigation, the assistant, the project presentation and a short mobile viewport.

## Run it locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open [http://localhost:3001](http://localhost:3001). The 3D presenter can take a few seconds to load the first time.

The port is set in the `dev` and `start` scripts in `package.json`.

### Optional: live voice and contact email

The site works without any keys, using recorded answers only. To enable live voice and the contact form, copy `.env.example` to `.env.local` and fill in:

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Live answers (Google AI Studio free tier) |
| `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID` | Live speech |
| `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM` | Contact form email |
| `LIVE_VOICE_ENABLED` | Set to `false` to turn live voice off |

Rate limits can be adjusted with the variables listed in `.env.example`. Never commit `.env.local`.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run test:dialogue` | Unit tests for intent routing |
| `npm run test:rate-limit` | Unit tests for the rate limiter |
| `npm run test:request-guard` | Unit tests for origin, size and bot checks |
| `npm run test:e2e` | Playwright end-to-end tests |
| `npm run validate:dialogue` | Check dialogue lines for duplicates, empty text and the digit policy |

## Project structure

```
src/
  app/          Next.js routes and the two API routes (contact, live-voice)
  components/   Page sections, assistant panel, stage controls
  stage/        3D scene, camera, presenter and character animation
  dialogue/     Intent routing and query normalisation
  content/      Copy, intents and recorded dialogue lines
  voice/        Audio playback, lip-sync timing, speech recognition
  live/         Live voice client, config and knowledge prompt
  lib/          Rate limiting and shared helpers
e2e/            Playwright tests
public/         3D model, recorded voice lines, project images
```

## Status

The live demo runs on Vercel with recorded answers. Live Gemini and ElevenLabs voice and the contact email need API keys, so they are off on the demo until keys are added. To run your own copy, deploy with your own keys and keep the rate limits enabled.
