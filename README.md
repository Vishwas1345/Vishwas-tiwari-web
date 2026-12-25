<div align="center">

<img src="public/favicon.png" width="96" alt="Vishwas Tiwari" />

# I build brains for software.

**The portfolio of Vishwas Tiwari, AI/Backend Engineer.**<br />
2,600 glowing neurons that rewire themselves into everything I've built.

### [Open the site →](https://aboutvishwas.netlify.app)

<img src="docs/readme/hero.gif" width="100%" alt="Letters fly in and build a 3D brain made of Python code. Then the camera flies through the neurons, and they become a rocket that lifts off." />

</div>

## One set of neurons, every shape

There are no 3D models or videos here. Every shape is the **same 2,600 lines of light**, moving to new places as you scroll.

<table>
  <tr>
    <td align="center" width="33%"><img src="docs/readme/digit.gif" alt="A neural network reading a handwritten 3" /><br /><b>Digit Recognizer</b><br />A real network, thinking</td>
    <td align="center" width="33%"><img src="docs/readme/mountain.gif" alt="A light climbs a mountain trail and raises a flag" /><br /><b>Commit Climb</b><br />Your year of code, as a mountain</td>
    <td align="center" width="33%"><img src="docs/readme/truck.gif" alt="A fuel truck drives in and parks beside a map pin" /><br /><b>FuelMate</b><br />Fuel that comes to you</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/readme/plug.gif" alt="A plug pushes into a socket and sparks" /><br /><b>TestDino MCP</b><br />Plug your AI into your tests</td>
    <td align="center"><img src="docs/readme/dino.gif" alt="A glowing dinosaur stomps in and answers a question" /><br /><b>Dino</b><br />It knows your tests</td>
    <td align="center"><img src="docs/readme/year.gif" alt="Towers of light grow month by month" /><br /><b>My year on GitHub</b><br />Every tower is a real day</td>
  </tr>
</table>

## Things to try

- ✍️ **Draw a number** on the [Work](https://aboutvishwas.netlify.app/work) page. The network that reads it is the trained model from [Digit-Recognizer](https://github.com/Vishwas1345/Digit-Recognizer), running in your browser. Your drawing never leaves your device.
- 🌀 **Grab any shape** and spin it, with a mouse or a finger.
- 🚀 **Switch pages** and fly through the neurons to the next one.
- 🔊 **Turn the sound on**, top right. Every note is made on the spot.
- ⏱️ **In a hurry?** That button tells you about me in 30 seconds.
- 🤫 **Type the name of a certain dinosaur**, anywhere on the site.

## How it works

```mermaid
flowchart LR
  A[You scroll or<br/>change page] --> B[The page names<br/>a shape]
  B --> C[2,600 neurons look up<br/>their new places]
  C --> D[The graphics card<br/>moves them there]
  D --> E[Labels, light and<br/>reflection follow]
```

- **One canvas, never reloaded.** It sits behind every page, so shapes can turn into each other.
- **All 32 shapes live on the graphics card**, 28 points for each neuron. Changing shape is just reading from a different picture.
- **It starts fast.** Only the shape you are looking at is built first. The rest are made one at a time while you read.
- **The words are normal text**, so they stay sharp, searchable and readable by screen readers.
- **Nobody is left out.** Phones get their own layout, people who prefer less motion get still shapes, and browsers without 3D get pictures.
- **The year updates itself** from my public GitHub profile, with a saved copy for when GitHub does not answer.

**Built with** React, TypeScript, [three.js](https://threejs.org), [GSAP](https://gsap.com), Tailwind CSS and Vite. Hosted on Netlify.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
```

Want to look inside? [AGENTS.md](AGENTS.md) explains the code, and [the spec](docs/specs/neuron-redesign/SPEC.md) explains what it should do and why.

---

<div align="center">

**Got something that needs a brain?**

[Say hi](https://aboutvishwas.netlify.app/contact) · [LinkedIn](https://www.linkedin.com/in/vishwas-tiwari-74893a300) · [Blog](https://testdino.com/blog/author/vishwas-tiwari) · [GitHub](https://github.com/Vishwas1345)

</div>
