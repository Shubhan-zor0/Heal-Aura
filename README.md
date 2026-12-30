# HealAura A.I

**Health information, made clearer.** HealAura A.I is an independent, offline-first health-education web application. It is a fresh browser implementation inspired by the provided HealAura screenshots; it is not a rename or a copy of the prior application.

## What's included

- A responsive dashboard and navigation drawer for desktop, tablet and mobile.
- Eight functional modules: AI Health Guide, First Aid, Health Library, Medicine Centre, Body Explorer, Emergency Centre, Health Academy and Dubai Health.
- A 67-topic searchable health-education library.
- A local question matcher that retrieves built-in educational explanations, detects a small set of emergency warning phrases and declines unsupported questions.
- First-aid awareness cards, nine interactive body-system summaries and a six-question learning quiz.
- General medicine-safety education, a multi-category unit converter and a non-diagnostic symptom check-in.
- Regional emergency contacts for India and the UAE, plus links to official Dubai/UAE health resources.
- Dark/light themes, adjustable text size, reduced motion, keyboard shortcuts, copy response, recent questions and local session clearing.
- No runtime framework, analytics, external fonts, API keys, login or database.

## Important: what the offline guide actually is

The current guide is **not a live large language model**. It uses deterministic keyword matching against the bundled `data.js` education library. It has no internet connection, clinical database, patient monitoring or live medical updates. When it cannot find a matching topic, it says so instead of inventing an answer. The emergency phrase check is limited and is not a reliable triage system.

HealAura A.I is for general education only. It does not diagnose, prescribe, recommend a personal medicine dose or replace a qualified healthcare professional. In an emergency, contact local emergency services directly; do not wait for the app.

## Project structure

```text
healaura-ai/
├── assets/
│   └── healaura-mark.svg
├── tests/
│   └── core.test.js
├── app.js              # UI, navigation and local interactions
├── core.js             # Offline answer matching and unit conversion
├── data.js             # Modules, 60 topics, first aid and quiz content
├── index.html
├── package.json
├── server.mjs           # Small Node.js development server
├── styles.css
└── vercel.json
```

## Run locally

Requirements: Node.js 18 or newer. There are no npm dependencies to install.

```bash
npm run dev
```

Open `http://localhost:4173` in your browser. Stop the server with `Ctrl+C`.

Run the built-in tests:

```bash
npm test
```

The app is plain HTML, CSS and JavaScript modules. You can also serve this folder with any static file server.

## Deploy to Vercel

1. Create a **new, empty GitHub repository** named `healaura-ai`. Do not initialise it with a README, licence or `.gitignore` because those files are already in this project.
2. Put this project folder on your computer, open a terminal in `healaura-ai/`, and run:

   ```bash
   git init -b main
   git add .
   git commit -m "Build independent HealAura A.I platform"
   git remote add origin https://github.com/YOUR_USERNAME/healaura-ai.git
   git push -u origin main
   ```

   Replace `YOUR_USERNAME` with your GitHub username.
3. In Vercel, choose **Add New → Project**, import the new `healaura-ai` GitHub repository and continue.
4. Select **Other** as the framework preset. Leave the Build Command empty; set the Output Directory to `.` if Vercel asks for one. There is no build step.
5. Deploy. Future pushes to the connected branch will trigger a new deployment.

`vercel.json` keeps clean URLs enabled. The application uses hash-free in-app state navigation and relative asset paths, so the same files can be served locally or from Vercel's static hosting.

## Connect a future AI backend (optional)

If you later want generative answers, add a server-side API route and call it from `app.js`. Keep provider keys on the server in environment variables; never place secrets in browser JavaScript. Retain the emergency and medical-safety boundaries, source attribution, and a visible live/offline status. Do not label a static keyword lookup as a generative AI system.

## Content and regional links

Regional emergency numbers and Dubai resources are linked to official sources in the Emergency Centre and Dubai Health module. Check official regional guidance again before relying on it, because contacts and public-health information can change.

- India national emergency response (112), Ministry of Home Affairs: <https://www.mha.gov.in/index.php/scheme/dial-112-emergency-response-support-system-erss>
- UAE emergency contacts: <https://u.ae/en/Media/Emergencies>
- Dubai Health: <https://dubaihealth.ae/en>
- Dubai Health Authority: <https://www.dha.gov.ae/en>
- UAE health and fitness: <https://u.ae/en/Help/FAQs/health-and-fitness>

## License

No third-party runtime packages are included. Add a licence of your choice before making the repository public if you want to specify reuse terms.
