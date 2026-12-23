# Lokesh Babu, AI Engineer

My portfolio: https://lokie-ai-portfolio.vercel.app

![LOKESH in orange and yellow graffiti on a concrete wall, beside a pasted sketch of me, a Himalayan 450 and a German Shepherd](public/og.jpg)

One long concrete wall. As you scroll, a spray can fills in the lettering and drawings, and the wet paint drips. Projects are pasted posters, the full list is a set of stickers, and the wall is yours too: pick a colour, then hold and drag to paint on it. By day, leaves throw shadows over the wall. At night a street lamp flickers.

## How it is built

- Next.js 15, React 19, TypeScript and plain CSS, hosted on Vercel
- All paint is a plain 2D canvas, one per stretch of wall (`src/components/Wall.tsx`). Boxes in the page say what gets painted where
- `src/spray/paint.ts` turns lettering, line drawings (`src/content/doodles.ts`) and handwriting into a list of puffs from a can
- The canvas only works while something is wet, so the page stays light on phones
- On a phone you pick the can up first, so scrolling still works
- Handwriting is real text underneath, so it can be read aloud and searched. Visitors who ask for less motion get a finished wall
- Technology logos are from [Simple Icons](https://simpleicons.org) (CC0), loader icons from [Phosphor](https://phosphoricons.com) (MIT)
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
