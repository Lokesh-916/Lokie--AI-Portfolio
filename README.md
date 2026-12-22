# Lokesh Babu, AI Engineer

My portfolio: https://lokie-ai-portfolio.vercel.app

![The home page, with an ink sketch of me leaning on a Himalayan 450 beside a German Shepherd](public/og.jpg)

The home page takes a motorcycle wheel apart as you scroll, and uses each part to explain how I build AI systems. Then come the projects I would show you first. The rest of the site covers all my work, where I have interned and studied, and a chat that answers questions about me.

## How it is built

- Next.js 15, React 19, TypeScript and plain CSS, hosted on Vercel
- The wheel is modelled in code with Three.js (`src/components/home/wheel.ts`) and loads after the page. `Show.tsx` moves it with the scroll
- The mountains, sun and eclipse are one small WebGL shader (`src/components/Ridges.tsx`)
- Project pictures bend like water under the pointer (`src/components/Liquid.tsx`)
- Light and dark mode are named after two Himalayan 450 colours, Kamet White and Hanle Black. The new one opens as a circle from the button
- Slower devices get lower drawing quality automatically
- Loader icons are from [Phosphor](https://phosphoricons.com) (MIT)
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
