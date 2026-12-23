# Lokesh Babu, AI Engineer

My portfolio: https://lokie-ai-portfolio.vercel.app

![My name in cut-out letters beside a sketch of me, a Himalayan 450 and a German Shepherd in front of a red paper sun](public/og.jpg)

A film title sequence made of cut paper. The same handful of paper shapes rearranges itself into every scene: a sunrise, an eye, a projector, a head with one memory lifted out, a bridge, a road into the hills. Every project gets its own title card, and the full list rolls like closing credits. Dark mode is the late show: the wall goes black and the black paper takes the wall's colour.

## How it is built

- Next.js 15, React 19, TypeScript and plain CSS, hosted on Vercel
- The scenes are short lists of points in five colours (`src/paper/scenes.ts`). A project without its own scene gets one worked out from its name
- `src/paper/stage.ts` draws them on a plain 2D canvas. Shapes are cut into the same number of points, so any one can turn into any other
- Between scenes the paper shifts twelve times a second, like stop motion, which also keeps it light on phones
- `src/components/Stage.tsx` picks the scene from the section in view. Titles are cut letter by letter in `src/components/home/Cut.tsx`
- Visitors who ask for less motion get still scenes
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
