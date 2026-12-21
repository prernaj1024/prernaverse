# Voice recording sheet — PRERNAVERSE

Record each line as `assets-src/voice/<id>.wav`.

## Rules

- Say the **spoken** text exactly. No ad-libs.
- 48 kHz, 24-bit, mono.
- 0.5 s silence before and after each take.
- Two takes per line (`<id>_take1.wav`, `<id>_take2.wav`), plus `room-tone.wav` (10 s).
- Keep the same mic distance for every take.

## Lines

| ID | Spoken (exact) |
| --- | --- |
| a1-hello | Hi, I'm Prerna. Welcome to Prernaverse. |
| a1-role | I'm a web development intern. I build responsive web apps, and I use A I tools to plan, build and debug them. |
| a1-invite | I'd rather show you my work than list claims. Scroll down, or ask me something. |
| a2-aakruti | This is Aakruti. It's an e-commerce web app, and it's the main project in this portfolio. |
| a2-browse | You start by browsing the product catalogue. |
| a2-product | Open a product, and you get a page with its details. |
| a2-cart | Then you add items to the cart and carry on toward checkout. |
| a2-stack | Aakruti is built with Next J S, React and TypeScript, on a PostgreSQL database through Prisma. It has a Gemini shopping assistant and a virtual jewellery try-on. |
| a5-attendance | This is Aakruti Attendance, a staff and attendance app for the Aakruti jewellery workshop. The admin sees who's in, who's late, and who's absent at a glance. |
| a5-checkin | Staff check in by scanning a Q R code at the entrance. The app also checks their location and their registered phone, so nobody can check in for someone else. |
| a5-calendar | The admin gets a calendar of everyone's attendance, and can fix a day or approve a correction request. |
| a5-leave | Staff apply for leave from their phone. The admin approves or rejects it, and days beyond the balance become unpaid. |
| a5-salary | At the end of the month, salary is worked out from attendance, with deductions and night shift pay. The admin reviews it, then locks the month. |
| a5-hindi | The whole app works in English and Hindi, and every change is recorded in an activity log. |
| a5-who | It's built for the workshop. Staff use it on their phones, and the admin manages everything from a dashboard. |
| a5-stack | Aakruti Attendance is built with Next J S, React and TypeScript, on PostgreSQL through Prisma. I built it with Cursor, and it has its own sign-in with authenticator codes. |
| a5-demo | There's a live demo. Open it from the presentation and sign in as staff or admin with one click. Everyone in it is fictional. |
| a3-modes | This workspace is for an assistant I'm building. It has three modes: Know, Analyse, and Act. |
| a3-know | Know answers from notes you've saved, and names the source. |
| a3-analyse | Analyse reads a brief and points out what's unclear, and what to check first. |
| a3-act | Act turns a decision into a short list of steps, then waits for you to approve them. |
| a3-not-live | None of these modes are connected yet. Everything you hear from me here is recorded. |
| a3-learn | I learn by building. If I can't walk you through a project, it doesn't go on this site. |
| a3-ai | I plan with ChatGPT and build with Cursor, and I check what they produce before it goes on this site. |
| a3-numbers | And if I haven't measured something, you won't see a number for it here. |
| a4-contact | If you'd like to talk about an internship or a project, the contact section is just below. |
| a4-resume | My resume is in the contact section. Tap the Resume button to open it. |
| a4-github | My GitHub is linked in the contact section. The attendance app also has a View code button in its presentation. |
| a4-linkedin | You'll find my LinkedIn in the contact section. Tap the LinkedIn button to open it. |
| a4-thanks | Thanks for stopping by. |
| q-again | Hello again. |
| q-site | This site is one Next J S page. The 3D stage runs in your browser, and my voice is recorded, not generated. |
| q-boundary | That isn't something I've put on this site, and I'd rather leave it out than guess. |
| q-unknown | I don't have a recorded answer for that. Try one of the questions below. |

## Pronunciation notes

- PRERNA — say as you normally say your name.
- AAKRUTI — keep consistent across takes.
- ANALYSE — British pronunciation.
- Letter names are separate words: O S, A I, J S, Q R.

When takes are chosen, copy the final WAV to `assets-src/voice/<id>.wav` (no `_take` suffix) and run `npm run build:voice`.
