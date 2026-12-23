# Lokesh Babu, AI Engineer

My portfolio: https://lokie-ai-portfolio.vercel.app

![My name in wide black letters beside a portrait made of thousands of dots on a lime circle](public/og.jpg)

One sheet of 21,000 dots sits behind every page. Scroll, and the same dots leave one picture and swarm into the next: a portrait, a stack of case files, a sphere with one side coming loose, a bridge, a dog. Move the cursor through them and they scatter, then find their way back.

## How it is built

- Next.js 15, React 19, TypeScript and plain CSS, hosted on Vercel
- The dots are plain WebGL2, with no 3D library. Each dot is on its own spring (`src/dots/field.ts`), so any change can be interrupted halfway
- The pictures are drawn in code or read from a sketch, then sampled on a tilted grid like a printing screen (`src/dots/shapes.ts`)
- `src/components/Field.tsx` picks the picture from the section in view. Any section with `data-dots` can ask for one
- In dark mode the dots become the light, and turn dark again where they cross the lime shape
- Phones get fewer dots. Visitors who ask for less motion get still pictures, and browsers without WebGL get the original sketch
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
