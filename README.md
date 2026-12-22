# Lokesh Babu, AI Engineer

My portfolio: https://lokie-ai-portfolio.vercel.app

![The home page, with an ink sketch of me riding a Himalayan 450](public/og.jpg)

The home page is one long ride. As you scroll, the bike moves past the projects I would show you first. The rest of the site covers all my work, where I have interned and studied, and a chat that answers questions about me.

## How it is built

- Next.js 15, React 19, TypeScript and plain CSS, hosted on Vercel
- The ride is a small `requestAnimationFrame` loop in `src/components/Ride.tsx` that only moves layers with transforms. It stops when it is off screen
- GSAP MorphSVG draws the first-visit loader, and is only downloaded when the loader plays
- The chat uses `gpt-oss-120b` on Groq, with a backup model, a topic filter and a rate limit
- Visitors who ask their device for less motion get a still version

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
