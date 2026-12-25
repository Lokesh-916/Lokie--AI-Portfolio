# Lokesh Babu, AI Engineer

My portfolio: https://lokie-ai-portfolio.vercel.app

![A rider on a cream Himalayan 450 on a mountain road, with my name above it](public/og.jpg)

The home page is a short film that you scroll, shot as one unbroken take. A rider goes from the Western Ghats through a forest, past a waterfall, up to Ladakh, over a snow pass and into a camp. It plays by day in the light theme and by night in the dark one. My work appears along the way, dogs wait to be patted, there is an engine to start, and a German Shepherd called Lokie answers questions about me.

## How it is built

- Next.js 15, React 19, TypeScript and plain CSS, hosted on Vercel
- The film is one 238 metre ride rendered in Blender Cycles. The scenes are Python scripts in `assets/render`: terrain, roads, the bike, the rider, water and planting. `take.py` holds the single camera path. `queue.sh` renders six lands from that same camera, `join.py` blends each one into the next by distance along the road, and `finish.sh` fills in the frames between and writes AVIF
- `src/ride` plays it. The film is cut into short pieces of video that the graphics chip decodes as you scroll, forwards or backwards, and WebGL draws the current frame. Older browsers get single pictures. The engine sound is synthesised in the browser and follows the scroll speed. Phones get their own upright version
- Each dog's position is exported from Blender for every frame, so the buttons stay on the dogs
- The name, the footer sign and the still pictures are made of dots, and move a little all the time
- Visitors who ask for less motion get still frames
- Plants, rocks and skies are from [Poly Haven](https://polyhaven.com) (CC0) and technology logos from [Simple Icons](https://simpleicons.org) (CC0)
- Lokie, the dog in the corner, suggests a question for each page and answers on the spot. The chat uses `gpt-oss-120b` on Groq, with a backup model, a topic filter and a rate limit

The film and pictures are © 2026 Lokesh Babu.

## Run it

```bash
pnpm install
pnpm dev
```

The chat needs `GROQ_API_KEY` in `.env.local`. Emailing chat transcripts needs `RESEND_API_KEY` and `YOUR_EMAIL`; see [EMAIL_SETUP.md](EMAIL_SETUP.md).

## Change the content

- Projects: `src/content/projects.ts`
- Experience, education and skills: `src/content/site.ts`
- The places and the dogs: `src/content/ride.ts`
- What the chat knows: `src/app/api/chat/prompt.ts` and `projects.ts` beside it
