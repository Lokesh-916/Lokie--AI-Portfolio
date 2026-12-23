# Lokesh Babu, AI Engineer

My portfolio: https://lokie-ai-portfolio.vercel.app

![My name in giant letters across a snowy mountain range, with a black iron hammer standing in front of it](public/og.jpg)

The home page is a film that plays as you scroll. A forged hammer waits in the snow, a suit of armour comes apart and goes back together, dew on a spider web holds my projects, a shield carries the places I have worked, a vault throws its paper in the air, a workbench holds what I like, and a Himalayan 450 waits on the road to Kaza. Every part of it says something about my work, and other pages open over one of its scenes.

## How it is built

- Next.js 15, React 19, TypeScript and plain CSS, hosted on Vercel
- Every object is modelled by Python scripts in Blender (`assets/film`) and path traced with Cycles. No downloaded models, textures or photos. The hammer, armour, shield, vault and banknotes are original designs
- There are two complete films, one lit for night and one for day, on the same camera path. Switching the theme changes the light on the exact frame you are looking at. Phones get their own upright version
- `src/film/reel.ts` downloads frames from coarse to fine and decodes only those around the playhead. `player.ts` scrubs them in WebGL, and `shader.ts` adds what is live: snow, dust, the lightning, the burn between scenes and the water drops that refract the web behind them
- Blender also exports where each part is on screen in every frame, so real links and labels can follow objects in the film (`src/film/pins`)
- The big name slides behind the hammer using a separate cut-out render
- The runes on the hammer spell "I take it apart until I know why it works"
- Slower devices get lower drawing quality automatically. Without WebGL you get still frames, and visitors who ask for less motion get a film that only moves when they scroll
- Technology logos are from [Simple Icons](https://simpleicons.org) (CC0), loader icons from [Phosphor](https://phosphoricons.com) (MIT)
- The chat uses `gpt-oss-120b` on Groq, with a backup model, a topic filter and a rate limit

## Render the film again

```bash
python assets/film/papers.py tex          # the banknote and the blueprint
blender -b --factory-startup -P assets/film/s1.py -- theme=night size=1600x900 out=masters
python assets/film/encode.py masters
```

`s1.py` to `s7.py` are the scenes. The lettering on the shield, milestone and paper needs a font file at `tex/letters.ttf` (I used Anybody). Options are listed at the top of `lib.py`.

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
