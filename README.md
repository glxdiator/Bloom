# Bloom

**AI is the doorway. Humans are the help.**

Many young people already talk to AI about how they feel. Bloom is a prototype of what should happen next: when a chat gets heavy, it helps the person reach a real professional, and they decide what that professional sees.

It was made at the E³UDRES² Hackathon 2026 in Timișoara, for the AI Ethics challenge. I was the team's only engineer and built the app. My teammates did all the non-technical work.

![Welcome screen, gentle check-in, handover options and exercises](docs/screens.png)

> Bloom is a hackathon prototype, not a clinical tool. The professionals, the parental consent and the wearable are simulated. In an emergency in the EU, call 112.

## What it does

- **Listens and asks before assuming.** It never diagnoses, and it says that it's an AI.
- **Notices risk in the text**, using editable rules plus the model's own rating. The higher of the two always wins.
- **Hands over on your terms:** share a short note you approve line by line, or start fresh.
- **Keeps help one tap away:** 112, 116 111 for under-18s and 116 123 for adults.
- **Adapts to age:** under 14 is blocked, 14 to 17 needs parental consent, and helplines never do.
- **Offers small tools:** breathing and grounding exercises, a mood tracker and a simulated wearable.

## Privacy

There is no account and no database. Chats and moods stay in the browser, and one tap deletes everything.

With live replies on, recent messages go through the app's server to Google Gemini to generate an answer. The server doesn't log chat text. Demo mode uses scripted replies and sends nothing.

## Tech stack

Next.js (App Router), React 19, TypeScript, Tailwind CSS 4 and the Gemini API.

Gemini can be slow or busy, so the [chat route](app/api/chat/route.ts) starts a backup request when the first one lags, switches between two models, and falls back to a script after 9 seconds.

## Run it locally

```bash
npm install
npm run dev
```

Open <http://localhost:3000/app?demo=1> for demo mode, which needs no key. For live replies, put `GEMINI_API_KEY=...` in `.env.local`.

`npm test` checks the risk rules.
