# Lokesh Babu, AI Engineer

My portfolio: https://lokie-ai-portfolio.vercel.app

![My name standing on stilts above a mountain road, with a rider and a German Shepherd on a Himalayan 450](public/og.jpg)

The whole site happens on one hand-drawn mountain road. Scrolling rides a Himalayan 450 up it, with a German Shepherd on the back seat. Each project changes the terrain: film clips fly to two towers, seven gates stand over the road, a bridge crosses the gorge, and fog clears. The ride ends at a campfire, where a chat answers questions about me. Other pages open as sheets of paper over the same world.

## How it is built

- Next.js 15, React 19, TypeScript and plain CSS, hosted on Vercel
- The world is three.js with shaders written by hand (`src/world`). `ink.ts` draws the hatching, outlines, sky and paper. In dark mode the same scene turns into a scratchboard, where light is what gets scratched out
- `route.ts` is the road and terrain, `things.ts` the landmarks, `engine.ts` the bike and camera
- The bike, rider and dog were modelled with a Python script in Blender. Everything else is made in code when the page loads
- The painted wall, film frames and kilometre stones are drawn on canvases (`draw.ts`)
- The elevation profile on the home page can be dragged. Engine and wind sounds are synthesised, and off until you ask
- Slower devices get lower drawing quality automatically. Without WebGL you get a still drawing, and visitors who ask for less motion get a world that only moves when they scroll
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
