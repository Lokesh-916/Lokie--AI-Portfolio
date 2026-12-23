# Lokesh Babu, AI Engineer

My portfolio: https://lokie-ai-portfolio.vercel.app

![Five versions of the portfolio side by side](public/og.jpg)

This branch holds five versions of the same portfolio. Each one is a different place with its own way of moving around.

| Page | What it is | How you move |
|---|---|---|
| `/pass` | A cream Himalayan 450 on a mountain pass | Scrolling walks the camera around the bike |
| `/gallery` | A concrete museum where each project is a sculpture | Scrolling walks down the hall |
| `/board` | A circuit board with the projects etched on its chips | Scrolling flies low over it |
| `/lake` | One jetty and one lake | Scrolling moves the time of day |
| `/table` | Twenty-one objects on a stone table | Drag, throw or open them |

## How it is built

- Next.js 15, React 19, TypeScript and plain CSS, hosted on Vercel
- Every place is modelled by Python scripts in Blender (`assets/render`) and rendered with Cycles. No downloaded models or textures
- `src/shared/Film.tsx` plays the rendered frames on a canvas as you scroll. `reel.ts` loads every sixteenth frame first and keeps only a few decoded, so phones do not run out of memory
- Day and night are rendered separately, and so are wide and tall screens
- Visitors who ask for less motion get pictures that only change when they scroll
- The chat uses `gpt-oss-120b` on Groq, with a backup model, a topic filter and a rate limit

## Run it

```bash
pnpm install
pnpm dev
```

The chat needs `GROQ_API_KEY` in `.env.local`. Emailing chat transcripts needs `RESEND_API_KEY` and `YOUR_EMAIL`; see [EMAIL_SETUP.md](EMAIL_SETUP.md).

## Change the content

- Projects: `src/content/projects.ts`
- Experience, education and skills: `src/content/site.ts`
- What the chat knows: `src/app/api/chat/prompt.ts` and `projects.ts` beside it
