# Vishwas Tiwari, portfolio

A personal site where 2,600 glowing neurons rewire themselves into whatever you are looking at: a brain written in Python on the opening screen, a brain that lights up by skill, a mountain for Commit Climb, a compass for Interview Compass, the word "hi" on the contact page.

One of those shapes is real. The number network on Work is the trained model from [Digit-Recognizer](https://github.com/Vishwas1345/Digit-Recognizer), running in your browser. Draw a number and watch it think. Drawings never leave your device.

## Pages

| Address | What is there |
|---|---|
| `/` | Hello, who I am, skills (pick a group to light up part of the brain), my year on GitHub, social links |
| `/work` | Nine main projects, then the smaller ones |
| `/experience` | TestDino and DotSquare AI, and the résumé |
| `/blog` | The five most read posts, and a link to all of them |
| `/contact` | Email, WhatsApp, LinkedIn, GitHub |

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # checks types, then builds into dist/
npm run lint
```

## Built with

React, TypeScript, Vite, Tailwind CSS, [three.js](https://threejs.org) for the neurons, [GSAP](https://gsap.com) for the words, and the Geologica font. Hosted on Netlify.

How it all works, and how to change it: [AGENTS.md](AGENTS.md). What it is meant to do: [the spec](docs/specs/neuron-redesign/SPEC.md).
