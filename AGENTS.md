# AGENTS.md

Vishwas Tiwari's portfolio. A static site: React 18, TypeScript (strict), Vite, Tailwind, React Router, three.js, GSAP. One small server function (`netlify/functions/year.js`, run by Netlify), and no database. Use npm.

`npm run dev`, `npm run build` (types, then build), `npm run lint`.

## How it works

One set of 2,600 neurons (`src/brain/`) sits behind every page and never reloads. Each `<Section shape="...">` on a page names a shape. Scrolling between sections, or changing page, rewires the neurons from one shape to the next.

| File | Job |
|---|---|
| `src/data.ts` | All facts: projects, jobs, skills, links. Most edits happen here |
| `src/pages/*` | One file per page. Addresses are in `src/App.tsx` |
| `src/components/Section.tsx` | One stop on a page: its words, its shape, the text reveal |
| `src/components/DrawPad.tsx` | The number drawing box |
| `src/components/Chooser.tsx` | One screen with a list, for each job and for the blog posts: choosing a line rebuilds the picture |
| `src/components/Skills.tsx` | The skill groups that light up parts of the brain |
| `src/brain/shapes.ts` | Where every neuron goes in every shape, its colour, labels and brightness |
| `src/brain/python.ts` | The Python code the opening brain is written in, and where each letter goes |
| `src/brain/logo.ts` | The TestDino logo, and the icons of the tools around it |
| `src/brain/work.ts` | Most of the pictures on Work, Experience and Blog |
| `src/brain/stage.ts` | Draws the neurons and moves them between shapes. Downloads alongside the page (see `early-downloads` in `vite.config.ts`), and makes each shape just before it is needed |
| `src/brain/control.ts` | How pages talk to the neurons (chosen skill, drawing) |
| `src/brain/network.ts`, `weights.json` | The real trained model from the Digit-Recognizer repo |
| `netlify/functions/year.js`, `src/brain/year.ts` | Daily GitHub contributions for the year skyline, read from the public profile. `year.json` is the saved copy used when that fails, and always with `npm run dev` |
| `src/brain/moves.ts` | The little stories: parts of a shape that move when you reach it |
| `src/components/Tools.tsx`, `src/sound.ts` | The 30-second summary, and the sounds |
| `src/components/Dino.tsx` | A hidden one: type "dino" |
| `src/index.css` | Colours and component styles |

## Common changes

- **Project, job or skill:** edit `src/data.ts`. `SKILLS` must stay in the order of the brain regions set in `shapes.ts`, and `SMALLER` in the order of the little `objects` there. A new smaller project needs its own object.
- **New shape:** add its name in `control.ts`, then to `ORDER`, `LOOK` and `makers` in `shapes.ts` (or `pictures` in `work.ts`), and add a picture at `public/stills/<shape>.webp` for browsers without 3D.
- **Résumé:** replace `public/Vishwas-Tiwari-Resume.pdf`, keeping the name.
- **Phone layout:** switches at 900px, set in `tailwind.config.ts`, `index.css` and `stage.ts`. Change all three.

## Rules

- One idea per screen, in few words.
- The About part of Home never names an employer, so it cannot go out of date. Jobs live on Experience.
- Plain words a non-engineer understands. No em dashes.
- Facts must match the résumé and the project READMEs. Never invent numbers.
- Words are normal page text, never drawn in the 3D.
- Everything must work without 3D, with reduced motion, by keyboard, and at 390px wide.
- Never hide words with `visibility` or `display` while they wait to appear: keyboards and screen readers could not reach them.
- Colours come from the variables in `index.css`.
- Nothing a visitor draws or types is sent or stored.
