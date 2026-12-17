# Zeeshan Alam · SOC Command Center

[Explore the live portfolio](https://zeeshan-alam-soc.hushedlight16.chatgpt.site/) · [Résumé (PDF)](public/resume/Zeeshan_Alam_SOC_Analyst.pdf) · [LinkedIn](https://www.linkedin.com/in/zeeshanalam21/) · [Investigation playbook](https://github.com/Zeeshan2374/SOC-Alert-Investigation-Playbook)

I work in security operations in Bengaluru, India. This portfolio shows how I investigate identity and endpoint alerts, write detections and document decisions. All incidents and event data in the interactive labs are synthetic.

![Zeeshan Alam's portfolio on desktop](docs/profile.webp)

## Explore the portfolio

- **Recruiters** can select **Recruiter View** to review experience, skills, credentials and projects in a printable layout. [Preview this view](docs/recruiter.webp) or [see the mobile layout](docs/mobile.webp).
- **Analysts** can open the [SOC lab](https://zeeshan-alam-soc.hushedlight16.chatgpt.site/#lab), filter the incident queue, compare seven detections in KQL and SPL, and follow five investigations from alert to report. Try raising a failed sign-in threshold and compare the results.
- **Developers** can select **3D SOC** for the WebGL workstation. The portfolio supports keyboard search with Ctrl+K or ⌘K, a motion toggle and a static fallback. Type `help` in the simulated terminal to see available commands.

## Case studies

| Project | What to explore |
| --- | --- |
| [Cloud SOC & DFIR Lab](https://zeeshan-alam-soc.hushedlight16.chatgpt.site/projects/0/) | Follow Windows and Linux telemetry from AWS endpoints through Fleet and Elastic to Kibana. |
| [Operation ShadowTrace](https://zeeshan-alam-soc.hushedlight16.chatgpt.site/projects/1/) | Correlate Suricata alerts, packet summaries and Windows evidence in a defensive exercise. |
| [SOC Alert Investigation Playbook](https://zeeshan-alam-soc.hushedlight16.chatgpt.site/projects/2/) | Search nine alert types and review evidence, false positives and escalation criteria. |

## Architecture

The Next.js App Router and React render the portfolio in TypeScript. Tailwind and custom CSS handle the layouts. React Three Fiber renders procedural Three.js geometry and shaders. Recharts powers the dashboard.

| Path | Responsibility |
| --- | --- |
| `src/app` | Main page, case studies, metadata, sitemap and application styles |
| `src/app/api` | Server-side GitHub data and validated contact requests |
| `src/three` | Workstation, globe, interactive objects and textures |
| `src/components` | Lab, search, projects, terminal and profile controls |
| `src/data` | Editable professional content and synthetic teaching examples |
| `tests/site.spec.ts` | Browser tests and accessibility checks |

## Run the full application

Use Node.js 24 and npm. From the project directory, run the following commands.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. No secrets or database are needed to explore the portfolio. Add ?intro=1 to play the optional introduction once per tab session. The section menu can replay it. The animation control and Recruiter View persist per browser. Use Esc to close the scene or navigation menu.

## Verify locally

The included GitHub Actions workflow runs these checks on pushes and pull requests. See [QA.md](QA.md) for test coverage and limitations.

```sh
npm run check
npm audit --omit=dev
npm run build
npx playwright install --with-deps chromium
npm test
```

Playwright starts a server on 127.0.0.1 port 3123. Use CHROME_BIN to select an existing Chromium binary. Run against a local build with empty mail credentials. The test suite validates the PDF, server validation, fallback and reduced-motion states, local simulation and navigation. Repository UI tests use a fixture. See QA.md for separate live checks.

## Deployment options

- Vercel — import the repository as a Next.js project, use Node 24, run npm ci and npm run build, and protect preview deployments. Keep SITE_URL blank for noindex. Robots rules are not access control.
- Docker — run `docker build -t za-soc .` and `docker run --rm -p 127.0.0.1:3000:3000 za-soc`. Provide runtime secrets with a private env file. Place any shared deployment behind authenticated HTTPS access. Supply build args SITE_URL and NEXT_PUBLIC_PHONE only if approved.
- Standalone — after building, copy public to .next/standalone/public and .next/static to .next/standalone/.next/static. Run `node .next/standalone/server.js` with HOSTNAME=127.0.0.1 and PORT=3000 for local use.
- Optional static build — `node build.mjs --static` emits out/ for root hosting. The linked site uses the static version. It fetches public GitHub data directly in the browser and prepares mailto drafts. Next.js headers and server routes require server hosting. Set equivalent security headers at the static host and allow https://api.github.com in connect-src. The build temporarily moves src/app/api to api-stash and restores it on exit. Do not run builds concurrently. After a hard interruption, restore the directory before building.
- An embedded hosting manifest selects static output automatically in the hosted source checkout. Use `node build.mjs --server` to force the full server build there.

## Configuration and content

Copy .env.example to .env.local if needed. Keep secrets out of source control. Set RESEND_API_KEY and MAIL_FROM to a verified sender to enable delivery. The contact handler posts plain text only to the profile email. The UI reports provider acceptance, not inbox delivery. Without credentials, review the draft before sending it through an email client. Use a server-only, least-privilege GITHUB_TOKEN if necessary. Public repositories are limited to the most recently updated 100. Public events can be empty. GitHub responses are cached for 30 minutes on the server.

- src/data/profile.ts contains profile, roles, jobs, skill categories, projects, certifications, education and achievements. The project index is used in links and skill references. Append projects to preserve existing URLs. Each node maps to the same numbered entry in steps.
- Add a headshot under public/images and set profile.photo to its root-relative URL. The in-page preview stays in the current browser tab. Leave the phone environment variable empty to hide the separate link. Replace the PDF independently at public/resume/Zeeshan_Alam_SOC_Analyst.pdf.
- Only add verified credential fields. Optional fields include issued, expires, url and pdf. For a local preview, put an approved PDF under public/certificates and use its root-relative path.
- src/data/lab.ts contains fictional investigation cases, severity labels, teaching detections and playbooks. Update corresponding event mappings in src/components/Lab.tsx when changing the scenario order. No employer systems or real incident records are used.
- src/three contains procedural meshes, labels, textures and the globe rim shader. Globe geography uses Natural Earth via world-atlas. public/station.webp is a still captured from the original scene. Fonts are bundled through Fontsource. Inspect package licenses before redistribution.
- To intentionally enable indexing after approval, set SITE_URL to the final HTTPS origin without a trailing slash and rebuild. This enables canonical and social metadata, a homepage sitemap entry and crawler access.

## Simulation boundaries

The detection editor supports seven exact templates in KQL and SPL over a normalized ten-minute sample. The only supported change is the integer threshold after >= (one to three digits). The local evaluator groups matching rows by account and checks event order for the success-after-failures case. It never evaluates user text as code. The displayed fields are illustrative and need schema mapping for actual deployments. The terminal uses a fixed command dictionary. No command interpreter, analytics scripts, uploaded customer logs or credential collection are present.

The contact route enforces JSON, a 12 KiB streamed limit, strict Zod validation, a honeypot and five requests per minute per process. It uses a shared bucket unless TRUST_PROXY=1 is set behind an ingress that overwrites forwarded addresses. Add a shared rate limiter at the gateway before multi-instance use. The production CSP permits inline scripts and styles for Next hydration. Consider per-request nonces with dynamic rendering when hardening the server build.

## Portrait edition

The opening screen uses public/images/zeeshan.webp. This is the supplied photo, shown through a circular CSS frame. Replace the image or update profile.photo in src/data/profile.ts. The profile switch opens the Three.js scene on demand. The SC-200 and CEH labels open the corresponding credential details. Replace all identifying material before adapting the site for another person.

Use Ctrl+K or Command+K to search sections, case studies and lab exercises. Arrow keys select a match, Enter opens it and Escape closes the dialog. The same search is available from the magnifying glass on touch devices. Recruiter View limits the results to its visible sections.

## Ownership

This repository documents my personal portfolio. No open-source license has been granted. My photograph, résumé and branding are personal materials. Dependencies retain their respective licenses.
