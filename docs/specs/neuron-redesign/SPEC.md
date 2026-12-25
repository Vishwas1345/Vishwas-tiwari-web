# Portfolio redesign: the neuron brain

**One line:** a portfolio where one glowing 3D brain rewires itself into whatever page or project you are looking at, so visitors understand what Vishwas builds without needing to be technical.

## Problem
Today's site is one very long page (about 12 laptop screens, 18 on a phone) in a look many AI portfolios share. The newest projects are missing, the home page project cards use stock photos, and some facts disagree with each other.

## Who it is for
- **Recruiters and founders:** want to know who this is, what they have done, and how to reach them, in a minute.
- **Engineers:** want to see real projects, try them and read the code.

## Pages
A menu at the top of every page: **Home, Work, Experience, Blog, Contact**. Each has its own address that can be shared. Moving between pages does not reload: the same neurons rewire into the next page's shape.

| Page | What the neurons become | What is on it |
|---|---|---|
| **Home** | Neurons and letters fly in from all over the screen and build a 3D brain written in real Python, with a few letters always arriving, an iceberg (the app on top, the AI, servers and databases under the water), the brain with one lit region, a skyline of the year, a slowly spinning galaxy with each social icon floating over it, drawn in neurons and clickable | One idea per screen: who Vishwas is, with title in one short line, then what they do and how they work in four steps (with photo and studies), skills (one group open at a time, lighting its region), the year on GitHub, social links. Nothing else: projects live on Work |
| **Work** | A rocket leaving its pad, then a different shape for each project | An opening screen, then nine main projects as you scroll, then a list of nine smaller ones, each with its own little object that lights up when you point at it |
| **Experience** | A road through a gate for each job, then one picture for each thing done there, then an open door | The whole path in one look. One screen per job: its name, role and dates stay in view, and choosing a line from the list rebuilds the picture without scrolling. Ends by asking what to build next, with the résumé button |
| **Blog** | An open book, one picture for each post, then a stack of books | The five most read posts, most read first, picked by visitor numbers. Choosing one shows what it is about and a link to read it where it was published. Ends with a link to all posts |
| **Contact** | The word "hi" | Email, a copy button, WhatsApp, LinkedIn, GitHub, and the time in India |

## Work: projects from GitHub, and three from TestDino
**Main nine, in this order**

| Project | In plain words | Shape |
|---|---|---|
| Digit Recognizer | A brain written from scratch that reads handwriting | The working network |
| LabOps Copilot | When many cloud labs break at once, it works out which failures belong together and suggests a safe fix a person approves (simulated labs) | Twelve broken labs in one sphere round a glowing cause, with three unrelated ones outside |
| FuelMate | Order fuel and have it delivered | A fuel truck driving to your pin |
| Test Triage Assistant | Reads a failed test and says why it failed | A test report with one red cross, and a magnifying glass that finds the bug |
| Commit Climb | Your year on GitHub as a mountain you climb | A mountain with a glowing trail, camps and a flag |
| TestDino MCP | Lets Claude and Cursor look inside TestDino | A plug meeting its socket, with the TestDino logo inside |
| Dino | The assistant inside TestDino, which asks before it changes anything | The TestDino logo as a hologram, answering a question |
| Failure Classifier | The model in TestDino that says what kind of problem a failed test is | A prism: messy light in, clear colours out |
| Interview Compass | Paste a job post, get a full interview prep kit | A compass with a raised star |

Each has a link to the code and, where there is one, to the live app. The TestDino ones link to its public docs instead, say they were built with the team, and share nothing that is not already public.

**Smaller list:** Transaction webhook service, Test result backend, Computer price estimator, Gold price prediction, Email Sender Pro, Store analytics, Cafe bill analytics, Titanic survival, Flower species.

**Left out:** `mern-ecommerce-main` (the README belongs to another developer), Kode, forks, Playwright sample repos and this website.

## Shapes that do something

- Ten shapes tell their story when you reach them, and again on every visit: the rocket lifts off, the iceberg surfaces, the light climbs the mountain trail and raises the flag, the plug pushes in and sparks, Dino stomps in and answers a question, the books drop into a stack, the fuel truck drives in and parks at the pin, the door swings open and light floods out, the towers of the year grow month by month, and the tools fly in and dock round TestDino.
- On laptops, every shape stands over a dark polished floor, with a ring of its own light and a soft, blurred reflection below. A small gap keeps the two apart. Phones have no floor: the words sit where it would be and would cut it off.
- Moving to another page flies the camera through the neurons and out at the next page.
- With reduced motion, each shape simply shows how its story ends, and there is no flight.

## Small extras

- **In a hurry?** at the top of every page opens a 30-second summary: role, jobs, three best projects, main skills, résumé and contact.
- **Sound** is off until the visitor turns it on: a quiet hum, soft notes when a shape builds or is tapped, and a whoosh between pages. It is made on the spot, with nothing to download.
- Typing "dino" anywhere sends Dino running across the screen.

## Playing with the shapes

- Drag any shape with the mouse, or swipe it sideways with a finger, to spin it. Up and down on a phone still scrolls the page.
- Let go and it glides on, rests, then turns back to its front, so its labels read properly for the next look.
- Clicking or tapping still sends a wave of light through it. A drag that ends on an icon does not open its link.

## On phones

- The picture sits above the words and is sized to fill exactly the room they leave, so it is never cut off and never floats over a gap.
- Every stop on Home holds still with its picture and words together. About has too many words for one phone screen, so there it is two stops (who I am, then how I work) over the same iceberg.
- Held sideways, words go on the left and the picture on the right.
- The menu runs along the bottom, within reach of a thumb.

## Experience, skills and education, from the November 2026 résumé
- **TestDino**, AI/ML & Backend Engineer, Aug 2025 to Jan 2027. The link that lets Claude and Cursor read test results, used by most TestDino users; 5+ integrations; sorting errors into 5+ groups.
- **DotSquare AI**, AI Engineer, May 2024 to Jul 2025. 4+ AI projects, chatbots for pharmacy brands, automated workflows.
- **Skills:** the six groups on the résumé: languages, backend, databases, AI engineering, cloud, developer tools.
- **Education:** BCA, Bhagwan Mahavir University, 2023 to 2026, 7.6 CGPA.
- **Title:** AI/Backend Engineer on the opening screen and in shared links.

## Rules & edge cases
- Text is always normal page text, never part of the 3D, so it stays sharp, searchable and readable by screen readers.
- Everything on a page can be read if the 3D cannot run; a still picture of the shape takes its place.
- People who ask their device for less motion get still shapes and no automatic movement.
- The 3D never waits for anything it does not need: the shape on screen is built first and the others afterwards, one at a time. The number network downloads only after that, or when someone reaches it. If it cannot load, its shape is drawn with plain wires.
- Phones show the shape on top and the words below, with nothing overlapping.
- The number network runs on the visitor's own device. Drawings are never sent or saved.
- One idea per screen, in few words. Words fade as they scroll away, so only one screen has attention.
- On laptops, dots down the left side show where you are on the page and jump between screens.
- The year skyline updates itself from the public GitHub profile, a few times a day at most. If GitHub does not answer quickly, the saved copy from 24 December 2026 is shown. Until the end of March it shows the year that just ended, because a new year is nearly empty.
- There is no message form: the old one only opened the visitor's email app, which the email button does in one click.
- Free-hosted demos can take up to a minute to wake, so those links say so.
- The old `/portfolio` address leads to Work, and `/about` to that part of Home, so existing links keep working. Unknown addresses get a friendly "lost signal" page.
- Copy uses plain words and no long dashes.

## Impact
- **For visitors:** the main point in the first screen, and any page one click away.
- **On existing behaviour:** the old look, intro animation and long single page go away.

## Scope
**In:** the four pages, the not-found page, sharing picture and titles, the new résumé file, removing the old design's unused parts.
**Out:** a blog, a login or admin area, a light theme, and pulling projects from GitHub automatically (a hand-picked list allows plain descriptions and never breaks).

## Acceptance criteria
- [x] When a visitor uses the menu, each of the four pages opens at its own address and the neurons rewire without a reload.
- [x] When an address is opened directly or refreshed, that page shows.
- [x] When a visitor draws a clear number on Work, the network names it and the winning number lights up.
- [x] When a skill group is chosen by mouse, touch or keyboard, its region of the brain lights up.
- [x] When any project link is clicked, it opens the right repo or app.
- [x] When the page is 390 pixels wide, nothing overlaps or scrolls sideways.
- [x] When 3D is unavailable or less motion is requested, every word and link still works.
- [x] When the résumé button is used, the chosen résumé downloads.
- [x] The facts match the November 2026 résumé.

## Decisions
- The résumé button downloads the November 2026 résumé.
- About is part of Home, not its own page.
- Kode is left out: two people worked on it.
