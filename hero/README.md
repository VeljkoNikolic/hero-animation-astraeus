# Astraeus website: final developer handoff

Version 11 Dec 2026 (`config.json` 2026-12-11-handoff). Homepage desktop and mobile, keyframes A to O and the footer, and the 19 subpages. This is the final design handoff: it replaces every earlier package.

## Changes since the 7 Dec handoff

Replace all files from the 7 Dec package. New files: `axps/axps-025.css`, `axps/axps-026.css`, `sub.css`, `ax-sub.js`, the 19 subpages and the About Us images. `astraeus-logo.svg`, `axflow.js`, `soc-badge.png`, `ins-kf1.jpg` to `ins-kf3.jpg` and the other 29 `axps/*.css` files are unchanged.

- **Mobile (767 px and below), A to O:** section 4, "Mobile", lists the behaviour.
- **Subpages:** Architecture, Deployment Options, Insights (with five article pages and the RIA Market Monitor page), About Us, Careers (with six role pages), Contact, Legal. Section 6.
- **Homepage links:** nav, menu, footer, "Contact us", "Learn more" (K card 01), "Explore insights" (N), the N cards and "See us in action" (O) open the subpages. Subpages link back with `home.html?go=` and `?gok=` (section 3).
- **Copy:** section 3 holds the final copy, as built.
- **Desktop changes:** header logo fixed at 35 px; A subtitle and G headline breaks; text shadow lighter; J label rings larger; K fast clicks and the card 05 popups; the L to M preparation pauses while the room's camera turns; N sizing and Back to N; O title break; navigation without `?ax-dev`.
- **Mobile menu:** rebuilt with the desktop nav items (section 3, Header).
- **K card 05 (Lens):** two popups, styles in `axps/axps-025.css` and `axps/axps-026.css`.

The QA summary for this handoff is the Claude Doc "Astraeus website: QA list, changes since 7 Dec".

## 1. What you receive

| File | Purpose | Where it goes |
|---|---|---|
| `astraeus-hero.js` | Behaviour bundle: 3D scene, scroll sequence A to O, text timing, header, nav bar, menu, footer links, deep links, fallbacks | You host it |
| `config.json` | All tuned values for the sequence, desktop and mobile (`mobile` group). Edit only on Krispin's instruction | You host it next to the bundle (see section 2, step 3) |
| `lm.js` | L to M: the room's particles turning into the sea, both ways | You host it next to the bundle |
| `msea.js` | M, N and O sea; M copy and layout | You host it next to the bundle |
| `ins.js` | N: title, subline, three cards, button; Back from an article returns to N | You host it next to the bundle |
| `ocean.js` | O: copy, button and the footer move | You host it next to the bundle |
| `eexp.js` | E product screens orbiting the sphere (desktop), one screen per swipe (mobile) | You host it next to the bundle |
| `axflow.js` | Cursor trail for the M, N and O sea. Imported by `msea.js` and `ocean.js` | Same folder as `msea.js` and `ocean.js` |
| `reference.html` | The homepage structure to rebuild: every element, its class, its `data-ax` attribute, the accessible names and the final copy for A to L, the menu and the footer. Authoritative for structure and copy | Reference for the Webflow build |
| `astraeus-logo.svg` | Current logo (1226 × 234). Paste its paths into the logo Embed | Inside the `logo` link |
| `astraeus-hero.css` | Styles for the classes in `reference.html`. Also loaded by every subpage | Rebuild as Webflow classes, or paste into page custom code |
| `axps/*.css` | Styles of the K product screen collages (31 files) | Homepage custom code, in the order of `reference.html` |
| `soc-badge.png` | M SOC 2 badge | Same folder as `msea.js` |
| `ins-kf1.jpg` to `ins-kf3.jpg` | N card images | Same folder as `ins.js` |
| The 19 subpage `.html` files | Structure, copy and page styles of each subpage (section 6) | Reference for the Webflow build of each page |
| `sub.css` | Shared subpage styles | Subpage custom code, after `astraeus-hero.css` |
| `ax-sub.js` | Subpages: header, nav, menu, footer links, Legal tabs, form checks | Every subpage, before `</body>` |
| `about/` | About Us headshots (four) and investor logos (five) | Webflow assets for About Us |
| `README.md` | This file: setup, attribute contract, behaviour, QA checklist, open items | |

Live prototype: the Astraeus Hero Prototype artifact (homepage and subpages). It runs these files inside its own shell page, which is not part of the build.

## 2. Setup in Webflow

1. **Fonts.** Add Space Grotesk 300 and 700, Public Sans 400, 600 and 700, Inter 400, 500, 600 and 700, and Gelasio 700 (Google Fonts). Outside Webflow: `https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;700&family=Public+Sans:wght@400;600;700&family=Inter:wght@400;500;600;700&family=Gelasio:wght@700&display=swap`.
2. **GSAP.** Enable Webflow's built-in GSAP with the ScrollTrigger plugin. Outside Webflow, load GSAP 3.12.5 and ScrollTrigger before the bundle (see the comment in `reference.html`). The bundle uses `window.gsap` and `window.ScrollTrigger` and waits up to 5 seconds for both.
3. **Host the files.** Put every script, `config.json`, `soc-badge.png` and the `ins-kf` images in one folder on one host.
   - The modules import each other by relative path (`msea.js` and `ocean.js` import `./axflow.js`).
   - `astraeus-hero.js`, `msea.js`, `lm.js`, `ins.js` and `ocean.js` are ES modules. If the host is not the site's own domain, it must send `Access-Control-Allow-Origin` for the site's domain.
   - `astraeus-hero.js`, `msea.js` and `ocean.js` import Three.js r160 from `cdn.jsdelivr.net`. Allow that host if the site has a content security policy.
   - **Config path.** `astraeus-hero.js` reads the config from `data-ax-config` (step 6). `msea.js`, `ins.js` and `ocean.js` fetch `config.json` from the page's own path. If that fetch fails, they run on their code defaults. These differ from `config.json` for the O ending (`trustSecurity` `seaOCam1`, `seaBrk0`, `seaBrk1`, `seaBrkKeep`, `seaBrkB`) and the N cards (`insights` `nSideA0`, `nSideA1`, `nCardInUp`). See section 7.
4. **Build the structure** from `reference.html`, following the rules in section 3. Copy stays as normal Webflow text. Take the copy from `reference.html`; section 3 lists it as well. M, N and O are built by their scripts; do not build them.
5. **Add the scripts** before `</body>` on the homepage, in this order:
   ```html
   <script src="https://YOUR-HOST/eexp.js"></script>
   <script type="module" src="https://YOUR-HOST/msea.js"></script>
   <script type="module" src="https://YOUR-HOST/lm.js"></script>
   <script type="module" src="https://YOUR-HOST/ins.js"></script>
   <script type="module" src="https://YOUR-HOST/ocean.js"></script>
   <script type="module" src="https://YOUR-HOST/astraeus-hero.js"></script>
   ```
   `eexp.js` is a classic script, the others are modules. `reference.html` also holds a short inline script for the loader, first in `body`. Keep it.
6. **Point the root to the config.** On the root section, set the custom attribute `data-ax-config` to the config URL, for example `https://YOUR-HOST/config.json`.
7. **Styles.** Rebuild `astraeus-hero.css` as classes, or paste it into the page head inside a `<style>` tag. Add the 31 `axps/*.css` files in the order of `reference.html`, before `astraeus-hero.css`. The bundle writes positions, opacity and some sizes inline at runtime. Webflow styles set the starting state only.
8. **Do not include** `tsec.js` (the old M slabs, loaded only with `trustSecurity.mSea` 0).
9. **Page paths.** The homepage links to the subpages by file name (`architecture.html`, `contact.html` and so on) and the subpages link back to `home.html?go=…`. Replace these with the Webflow page slugs. Keep the `go` and `gok` query parameters on links into the homepage (section 3, Deep links).
10. **Subpages:** section 6.

## 3. Attribute contract

One custom attribute, `data-ax`, set in Webflow under Custom attributes. The bundle finds elements by these values. Class names are free to change if the styles move with them, with the exceptions listed under "Structural rules".

### Page outline
```
body
├─ div#ax-loader               first in body, with its inline script
├─ header.ax-header            fixed, holds logo, nav and menu-toggle
├─ div[data-ax=menu]           body level, outside the header and the root
├─ main
│  └─ section[data-ax=root]    first section of the page
│     ├─ canvas, fallback
│     ├─ hero-statement, hero-sub, cta-scroll, scroll-cue, question
│     ├─ copy (copy-title, 3 × copy-block)
│     ├─ pj (3 × pj-i, E product screens)
│     ├─ claims (row div with 3 × claim)
│     ├─ what-we-do
│     ├─ problem (title, 2 paragraphs)
│     ├─ solution (title, 1 paragraph)
│     ├─ diff-card (graph canvas, title, 4 step blocks, graph area, step nav)
│     ├─ k-title
│     ├─ l-title
│     ├─ l-zones (3 perspectives)
│     └─ k-cards (k-frame: k-close, k-shot, 6 cards, k-nav)
└─ footer[data-ax=footer]
```
Built at runtime by the scripts, not in the page: `m` (`msea.js`), `n` (`ins.js`), `o` (`ocean.js`), `k-marks` and `l-marks` (the K and L labels and triggers, `astraeus-hero.js`).

### Structural rules the bundle depends on
- **Root children are moved at runtime.** On load the bundle moves every child of the root into a new `div.ax-stage` it creates. Do not attach Webflow interactions to the root's children, and do not add extra wrapper divs around them.
- **Menu markup.** The menu holds a `nav` element (class `ax-menu-nav`) with a `ul.ax-menu-list` of the desktop nav items: Platform, Product, Who We Serve, Trust & Security, Resources, Company, then the Contact us pill (`a.ax-nav-cta.ax-menu-cta`). Product, Resources and Company are `li.ax-menu-dd` groups: a `button.ax-menu-b` (`aria-expanded`, `aria-controls`) and a `ul.ax-menu-p` with the HTML `hidden` attribute. One group opens at a time. The bundle sizes the `nav`; a click on the menu background, the `nav` or the `ul` closes the menu; a link closes it and goes to its target.
- **Menu logo.** Do not add a logo inside the menu. The bundle copies the page logo SVG into it (class `ax-menu-logo`).
- **Claims.** The markup stays: the three claims sit in one row div with class `ax-claims-row`. `story.claimsOn` 0 keeps them out of the sequence.
- **Line breaks.** A " / " in the copy below is a line break (`<br>`) inside the same element.
- **Figures.** Each figure's text is its final value ("100+ hrs", "75%", "70%"). The bundle counts up from 0.
- **Fallback.** The fallback div carries the HTML `hidden` attribute. Leave it empty, or put a still image in it: the bundle shows it only in the static layout.
- **Footnote markers.** Each claim line ends with `<sup class="ax-fn">*</sup>`. Keep it inside the `claim-line` paragraph.
- **J step blocks.** The four step blocks are direct children of the card, in step order, each with `data-ax-step` 1 to 4. Keep the class `ax-diff-block`.
- **K cards.** Six cards with `data-ax-k` 0 to 5 (capabilities 01 to 06), each with its collage in `k-shot` (`data-ax-k-shot` with the same number). Keep the page order of `reference.html`. The numbers 01 to 06 in the card titles come from the styles.
- **L perspectives.** Three blocks in `l-zones` with `data-ax-l` 0 (Firm Leadership), 1 (Operations & Finance), 2 (Advisors). Each holds an H3, `p.ax-l-line` and `p.ax-l-body`.
- **Nav, menu and footer links.** `data-ax-go` (a keyframe letter) goes to that section. `data-ax-gok` 1 to 6 goes to that K capability. Links to subpages are plain `href` links. `data-ax-ph` is no longer used on the homepage.
- **Deep links.** `home.html?go=J` (any keyframe letter) and `home.html?gok=1` to `6` open the homepage at that section or K capability. The subpages use them in their nav, menu and footer. They work without `?ax-dev`.
- **Line breaks by profile.** `br.ax-br-d` shows on desktop only, `br.ax-br-m` on mobile only (hidden by `astraeus-hero.css`). Plain `<br>` shows on both.

### Page level
| `data-ax` | Element | Notes |
|---|---|---|
| `root` | Hero section | First section on the page, top of the page. Needs `data-ax-config` |
| `canvas` | `<canvas>` inside root | Draws the scene |
| `fallback` | Empty div inside root | Hidden. Reserved for an optional still image in the static layout |

### Header
| `data-ax` | Element | Notes |
|---|---|---|
| `logo` | Link to home, `aria-label="Astraeus, home"`, containing `astraeus-logo.svg` as inline SVG (Embed), with `aria-hidden="true"` on the SVG | The SVG paths are the source the bundle draws in 3D. Rebrand: replace the SVG paths only. Keep `aria-label` |
| `nav` | `<nav>`, class `ax-nav`, `aria-label="Main"` | Links Platform (J), Product dropdown (Product overview to K, then capabilities 01 to 06), Who We Serve (L), Trust & Security (M), Resources (Architecture, Deployment Options, Insights) and Company (About Us, Careers, Legal) dropdowns, Contact us pill (Contact). Shown from 768 px up; fades in with the docked logo |
| `menu-toggle` | Button, `aria-label="Open menu"` | `aria-controls` = menu id, `aria-expanded="false"`. Shown below 768 px only |
| `menu` | Full-screen overlay div, `id="ax-menu"` | `role="dialog"`, `aria-modal="true"`, `aria-label="Site menu"`, HTML `hidden` attribute |
| `menu-close` | Button inside the menu, `aria-label="Close menu"` | |

### Hero (inside root)
| `data-ax` | Element | Extra attributes |
|---|---|---|
| `hero-statement` | H1 | |
| `hero-sub` | P, subheader | |
| `cta-scroll` | Button "Explore the foundation" (white pill, `ax-btn`) | `data-ax-target="J"` |
| `scroll-cue` | Button containing `span.ax-cta-label` ("Scroll to explore") and `span.ax-mouse` (`aria-hidden="true"`) | |
| `question` | H2 | |

### E (inside root)
| `data-ax` | Element | Notes |
|---|---|---|
| `copy` | Column wrapper | |
| `copy-title` | H2 | |
| `copy-block` | Div with H3 + P, three times | Page order = reveal order |
| `pj` | Wrapper of the product screens, `aria-hidden="true"` | |
| `pj-i` | One product screen, three times | Keep `data-w`, `data-w0`, `data-h` as in `reference.html` |

### Claims, G, H and I (inside root)
As in the 11 Nov handoff: `claims`, `claim`, `claim-figure` (`data-ax-count`, `data-ax-suffix`), `claim-line`, `what-we-do`, `problem`, `solution`.

### J, differentiators (inside root)
As in the 11 Nov handoff: `diff-card`, `diff-graph` (`data-ax-label` "Placeholder" sets the ring size only; the labels shown come from `differentiators.jgLabelList`), `diff-area`, `diff-nav`, `diff-step`, `diff-prev`, `diff-next`.

### K, products and capabilities (inside root)
| `data-ax` | Element | Notes |
|---|---|---|
| `k-title` | Div with H2 + P | |
| `k-cards` | Wrapper of the card frame | |
| `k-frame` | Card frame, `role="dialog"`, `aria-label="Products and capabilities"` | |
| `k-close` | Button, `aria-label="Close"` | |
| `k-shot` | Collage area | Holds six `div.ax-k-shotc` with `data-ax-k-shot` 0 to 5 |
| (none) | Card div, class `ax-k-card`, `data-ax-k` 0 to 5 | H3, lead P, body P, bullets. Card 0 has class `ax-k-card--long` |
| `k-learn` | "Learn more" link in card 0 | `aria-label="Learn more about the Astraeus foundation"`. Links to Architecture |
| `k-nav` | `<nav>`, `aria-label="Capabilities"` | Holds the counter and arrows |
| `k-step` | `span.ax-step-now` ("01"), `aria-live="polite"` | `span.ax-step-total` beside it ("/ 06") |
| `k-prev`, `k-next` | Buttons, `aria-label` "Previous capability" and "Next capability" | |

### L, who we serve (inside root)
| `data-ax` | Element | Notes |
|---|---|---|
| `l-title` | Div with H2 + P | |
| `l-zones` | Wrapper of the three perspectives | See structural rules |

### Footer
| `data-ax` | Element | Notes |
|---|---|---|
| `footer` | `<footer>`, body level after `main` | Logo link (`data-ax-go="A"`), address, copyright, LinkedIn, Contact us pill (Contact); `nav` "Footer" with columns Platform, Product, Who We Serve, Trust & Security (sections), Resources and Company (headings, with links to the subpages) |

### Copy
- A " / " is a line break on both profiles; " /d " a desktop-only break (`br.ax-br-d`); " /m " a mobile-only break (`br.ax-br-m`).
- A: H1 "AI-Native /m Infrastructure /d for /m Wealth Management"; subheader "Astraeus connects the data and rules a wealth firm runs on, then puts them to work across /d client service, operations, and investment decisions."; button "Explore the foundation"; cue "Scroll to explore".
- C: question "What could your firm become / if it could think as one?".
- E: title "More Time for Clients Means More Capacity for Growth"; copy blocks:
  1. H3 "See the Full Picture Before Client Meetings"; P "Astraeus connects household information, documents, and relationship history so advisors have the context they need before each conversation."
  2. H3 "Spend Less Time on Recurring Work"; P "Automate routine workflows using your firm’s rules and give your team a clear view of what needs attention."
  3. H3 "Grow Without Adding Complexity"; P "Put the same connected data to work across billing, research and client service as your firm expands."
- Claims (out of the sequence, `story.claimsOn` 0; the markup stays):
  1. Figure "100+ hrs"; line "Potential time returned to your firm each week*"
  2. Figure "75%"; line "Less time spent on recurring work*"
  3. Figure "70%"; line "Less administrative time per client request*"
- What we do (G): "Start with one workflow alongside your existing /d systems and expand as you see results."
- Problem (H): H2 "Disconnected Data Creates Work Before the Work"; P "Client records, investment data, documents, and business rules are scattered across systems."; P "Before a client review, billing run, or investment decision, your team has to reconcile records and piece together the full picture. As your firm grows, that effort grows with it.".
- Solution (I): H2 "One Connected Foundation, / Built the Way Your Firm Operates"; P "Explore how Astraeus brings client records, holdings, and documents together for client reviews, investment research, and billing."
- Differentiators (J): title "One Connected Foundation, Built the Way Your Firm Operates"; steps:
  1. H3 "Turn Unstructured Data / into Structured Data"; P "Astraeus turns statements, spreadsheets, and other documents into structured records using vision models and document-specific schemas. Each result is linked to its source, with uncertain information flagged for human review."
  2. H3 "Apply Your Firm’s Rules to the Connected Data"; P "Connect households, entities, accounts, and advisors using your firm’s definitions and operating rules. Carry that context into questions, calculations, and recurring workflows."
  3. H3 "Connect the Systems / You Already Use"; P "Bring data from custodians, portfolio systems, CRM, and your existing warehouse into a managed environment through a bidirectional integration framework. Keep the tools that work for your team while establishing shared records with data lineage for analysis and workflows."
  4. H3 "Build On an Open Platform"; P "Use our applications, connect your existing tools, or build your own through APIs and MCP. Our open platform gives your team access to the same APIs that power Astraeus, with role-based access controls governing who can see and use your firm’s data."
- K title: H2 "Put Your Connected Foundation Into Action"; P "Astraeus brings shared data and context into the work your firm does every day, helping teams prepare for client conversations, manage operations, and investigate investments while keeping people in control of decisions."
- K cards (`data-ax-k` 0 to 5 = 01 to 06):
  1. H3 "Foundation"; lead "Astraeus-managed infrastructure built for your firm."; P "Bidirectional integrations connect source systems to a managed data lake, data warehouse, and graph and vector databases. A configurable semantic ontology maps your firm’s data, relationships, and operating rules and traces data to its source."; P "Vision models structure documents. Deterministic tools handle calculations and entity resolution. Use Astraeus apps, connect your tools, or build via versioned APIs and MCP with role-based access."; P "Deploy on your terms: Choose Astraeus-managed multi-tenant, dedicated single-tenant, or private cloud deployment. We run and maintain the platform and tailor hosting, access, and model providers to your needs."
  2. H3 "Client & Account Management"; lead "See the relationship behind the accounts."; P "Bring households, entities, accounts, documents, and activity into a shared client record. Give advisors and operations the context to understand the relationship and coordinate the next step."; bullets: "Households, entities, linked accounts, and documents."; "Prospect pipelines, activity history, and shared tasks."; "Custom fields, record views, imports, and permissions."
  3. H3 "Reporting & Client Experience"; lead "Show clients the full picture."; P "Bring holdings, allocation, performance, and account activity into reports built around the client relationship. Keep the underlying records and reporting dates clear so the conversation can focus on what the information means."; bullets: "Flexible reporting periods, groupings, and portfolio views."; "Branded review packs, PDF exports, and dated report history."; "Client access to reports and documents."
  4. H3 "Advisor Productivity"; lead "Start the conversation with the context in hand."; P "Bring client information, meeting context, and follow-up work into the advisor’s day. Help the team prepare for reviews, capture what matters, and coordinate what happens next."; bullets: "Meeting briefs, transcription, summaries, and shared notes."; "Connected email and calendars, with follow-up drafts for review."; "Shared tasks and proposed client-record updates."
  5. H3 "Lens: Natural / Language Analytics"; lead "Get answers you can trace back to the evidence."; P "Ask about firm data and documents in plain English. Connect holdings with investment research, examine fee exceptions, or explore the business. Inspect source records and calculations, save the analysis, and share the result with the right team."; bullets: "Firm, client, and investment questions grounded in connected data."; "Source records and calculations behind each answer."; "Saved analyses, refreshable views, and dated report snapshots."
  6. H3 "Digital Workers / & Workflows"; lead "Make recurring work easier to run and review."; P "Apply your firm’s rules to supported workflows, from billing and fee review to advisor compensation and research. Digital workers help analyze information and surface exceptions; your team reviews results and controls the next step."; bullets: "Billing and fee review with traceable calculations."; "Advisor compensation with firm-specific rules."; "Research and exception analysis with evidence for review."
- K card 01 button: "Learn more" (`k-learn`, links to `architecture.html`).
- L title: H2 "A More Valuable Firm, From Every Perspective"; P "Growth depends on what your people have time to do. / Give them more room to lead, solve problems, and serve clients."
- L perspectives (`data-ax-l`):
  - 0: H3 "Firm Leadership"; line "Grow without multiplying the overhead."; body "See what drives profitability and where the business is stretched. Give your teams the capacity to take on more clients and complexity, with a clearer view of when and where to invest."
  - 1: H3 "Operations & Finance"; line "Focus your time where it’s needed most."; body "Your team’s expertise belongs in the decisions, not the reconciliation. Recurring processes follow your firm’s rules, with exceptions flagged for review alongside supporting records and calculations. Your team can investigate issues and make informed decisions without retracing every step."
  - 2: H3 "Advisors"; line "Start every interaction further ahead."; body "Spend less time piecing together a client’s financial life and more time helping them navigate it. Walk into each meeting with the household’s full picture, room for better questions, and a clear path from advice to follow-through."
- M (in `msea.js`, `COPY`): title "Protect Your Data & Control How It’s Used"; subtitle "Choose how the platform is deployed, who can access firm data, and where your team reviews AI-assisted work."; SOC 2: "SOC 2 Type II", "Security and data protection controls undergo independent examination."; column A: "Managed Deployment" ("Choose Astraeus-managed infrastructure or deployment within your firm’s private cloud."); "Monitoring & Support" ("Continuous monitoring, auditable logs, version history, and configurable retention."); "Human Oversight" ("Set review points for supported workflows and keep a record of all activity and changes."); column B: "Encryption" ("Protected firm data in transit and at rest."); "Access & Permissions" ("Control who can access data and use AI features through role-based permissions and tenant isolation."); "Data Privacy" ("Your data stays private. We do not use it to train or update AI models.").
- N (in `ins.js`): H2 "Insights"; P "Ideas for a more capable wealth firm. Practical perspectives on firm data, AI adoption, and the work of delivering advice at scale."; button "Explore insights" (Insights page). Cards (`ART`), each linking to its article page:
  - "Press" / "Astraeus Launches AI-Native Infrastructure for Wealth Management Firms" / "New platform to help advisory firms move beyond fragmented technology stacks and build intelligent, auditable,…" / "2 min read" (`insights-astraeus-launches.html`)
  - "Institutional Architecture" / "Open Architecture Was the First Principle. Open Weights Are the Second." / "Open architecture reshaped wealth management by separating advice from captive product shelves. Now the same p…" / "3 min read" (`insights-open-architecture.html`)
  - "Institutional Architecture" / "Architecture Before Autonomy: The Path To AI-Native Wealth" / "The transition from automation to agency in wealth management is not a feature rollout. It is a staged institu…" / "5 min read" (`insights-architecture-before-autonomy.html`)
- O (in `ocean.js`): H2 "What Could Your Firm Do With / More Capacity?" (break on desktop); P "Bring us a workflow your team wants to improve. We’ll show how Astraeus connects the data, supports the work, and fits your operating model."; button "See us in action" (Contact).

## 4. Behaviour summary

A to J behave as in the 11 Nov README, with the changes below. Desktop first; mobile follows under "Mobile". Values in brackets are `config.json` keys or code defaults.

- **Triggered transitions:** one scroll, swipe or key press plays the whole transition to the next keyframe. The keyframe after that is reached only after the landing. A swipe the other way during a transition is held until the landing (`zRevWait`, code default 1).
- **Fixed lengths:** every transition plays at its set length, whatever the swipe speed (`scroll.zSpeedOn` 0). M 3.2 s (`trustSecurity.mGlideS`), back × 0.75 (`mBackK`; measured 2.4 s), N 2.5 s (`insights.nGlideS`), O 3.2 s (`contact.oGlideS`), footer 1.4 s (`contact.pGlideS`).
- **Header logo:** once docked, a fixed 35 px tall on desktop, on every screen size, centred on the 120 px header line (`wordmark.wmHdrPx` 35; measured 183 × 35 at 1440 × 900). Mobile docks it at `wmHdrH` of the screen height (measured 184 × 35 at 390 × 844).
- **A, hero:** the title, subheader and button travel up with the logo as one block and fade as the logo docks. Scrolling up reverses it. "Explore the foundation" goes to J. Desktop subtitle on two lines, the first ending with "across" (`br.ax-br-d`).
- **E:** the sphere fits the screen, 24 px from the edges, at 0.9 of that size (`story.eGrowK`). The three product screens orbit the sphere and keep their size. A gold counter (01 – 03) sits above the three items.
- **E4 to G:** one glide, no stops at either end; the turn is 148.5° (`story.fgTurn`).
- **G:** desktop headline on two lines, the first ending with "existing" (`br.ax-br-d`).
- **H:** no cursor effect.
- **H to I:** one scroll plays the whole move.
- **J:** labels Clients, Accounts, Investments, People, Roles (`differentiators.jgLabelList`). 350 dots on the 550-dot layout (`jgDots`, `jgLayoutDots`). Label rings sized to fit "Investments" (`jgHubR` 34). › on 04 / 04 goes on to K.
- **J to K:** one scroll plays the move from the J card to the building.
- **K:** a particle building on a landscape with six numbered capability labels (01 to 06). A label, its trigger or the arrows open the capability card. A click during a card glide moves one card on from that glide's target. Card 05 (Lens) has two popups, the goal status chart and the fund marks table, opening on hover as the other product popups (`axps-025.css`, `axps-026.css`).
- **K to L:** the camera climbs the building into the room in one move.
- **L, the room:** three perspectives, left to right Advisors, Firm Leadership, Operations & Finance. A trigger turns the camera to its desk and fades its text in. Scrolling down steps through the perspectives left to right, then on to M. The L to M transition is prepared in the background while the page rests in L; the preparation pauses while the camera turns between perspectives (`lm.js`).
- **L to M:** the room's particles travel into the sea and form it.
- **Way back from M into the room:** one scroll up plays the transition back and lands on the room's centre view (measured after leaving from Operations & Finance). The parts in `astraeus-hero.js` that must stay as built: `mGlide`, `mOvRun`, `mBackRun`, `mGlideId`, `mNavWait`, `mLeft` with `window.__axMLeftOK`, the room view kept and restored (`lSnap`, `lRestore`, `lHomeTo`), and the `goTo` run-once landing (`snap.goDone`). In `lm.js`: `window.__axLMRevOK`, `__axLMGate` and the live hand-over (`window.__axLLive`).
- **M:** the sea seen from above. Centred title and subtitle; SOC 2 with its badge on the left; two columns of three items.
- **M, N and O sea:** dot size follows the screen height, so the mesh keeps the same look on every screen (`trustSecurity.seaSize` 1.2, `seaBright` 4.5).
- **N:** title, subline, three cards and "Explore insights". Each card opens its article page; the browser's Back from that article returns to N.
- **O:** title on two lines on desktop, the first ending with "With". "See us in action" opens Contact.
- **Nav jumps:** a link to the next section scrolls smoothly. A jump of more than one section plays the mark reveal: a navy cover with the white A mark, an instant jump under it, then the A grows and the cover fades. Nav, menu, footer, logo, "Explore the foundation" and the deep links work without `?ax-dev`.
- **Scroll bar:** hidden (`scrollbarHide`, code default 1).
- **Text over particles:** a navy text shadow on the letters (black in H), each layer at 0.27 on desktop and 0.405 on mobile (`astraeus-hero.css`); M copy at 0.3 on desktop and 0.45 on mobile (`msea.js`).
- **Large screens (desktop):** the stage is laid out at screen / k and scaled by k = min(width / 1440, height / 900), from 1 to 1.6. K and L labels, L triggers, the nav and the header logo keep their 1440 size.
- **Loader:** navy screen with the white logotype and a gold counter 0 to 100%. It fades out on the hero's first frame and never holds longer than 12 s.
- **Fallbacks:** reduced motion, no WebGL or a low frame rate switch to the static layout, as in the 11 Nov README.

### Mobile (767 px and below)
`config.json` `mobile.settings` and `mobile.keyframes` override any setting and any keyframe value on mobile. The one-swipe rule applies: one swipe plays one transition.

- **Header and menu:** logo top left; menu button on the logo line, right. The menu holds the desktop nav items; Product, Resources and Company open as an accordion, one at a time; Contact us pinned at the bottom. A section link closes the menu and goes to its section; each product link opens its own K card.
- **A, hero:** logo, title, subtitle and button centred as one group (`heroMobC` 0.5, `heroGapEm` 1.5, `heroSubGap` 11, `heroBtnGapM` 28). Title in three lines: "AI-Native / Infrastructure for / Wealth Management". Subtitle at the body size of E.
- **A to E:** one swipe plays the whole glide (`aTrigKM` 0.58 of `aTrigS`).
- **E:** E1 shows the title over the sphere. Each swipe plays one step: one product screen at the front of the orbit, with its item below. The sphere grows past both screen edges (`eMobR`, `eMobY`).
- **G:** the sphere matches E's on screen; headline centred.
- **H and I:** title and body left aligned on the 16 px gutters.
- **J:** no section title above the card; circles sized so every label fits; graph horizontal (`jgMobRot` 0, `jgMobStretchMax` 1.5). › on 04 / 04 goes on to K.
- **K:** card 01 shows its full copy, "Deploy on your terms" included, with the Foundation diagram below at full width and a fade as the cue that more follows. "Learn more" is a gold underlined link. › on 06 / 06 goes on to L.
- **L, the room:** a drag looks around the room; "Swipe to look around" shows only with the room title. Each trigger has its name centred above it, at body size, without the arrow. A tap opens that perspective's card, with its subheader in gold. The body copy is one paragraph. Scrolling steps through the three perspectives, then on to M. The room always leaves for M from step 03 (Operations & Finance); that transition is prepared from the moment the room is reached.
- **Way back from M:** one swipe up lands on the room's centre view (measured 2.4 s). It plays the transition when it is ready and fades when it is not (`__axLMGate`); in headless Chrome it faded every time.
- **M:** title, subline and list scroll as one column, left aligned. The page moves on to N only after the column's end, with an 80 px roadblock at both ends (`lsBlockPx`). M is always reached with the column at its top.
- **N:** a carousel: the first card centred, the next one peeking; a sideways swipe moves one card. "Explore insights" sits below the cards, with at least 16 px under it on every phone. No selected state on the cards.
- **O:** content centred on the screen, 16 px side padding, body 14 px.
- **Footer:** one column.
- **Spacing:** title, body and button gaps at 0.55 of the desktop spacing.

## 5. QA checklist

Desktop at 1440 × 900 and mobile at 390 × 844 unless noted. Compare against the live prototype. The Claude Doc QA list holds every change since 7 Dec, item by item. Desktop browser emulation is not Safari on iOS: test mobile on real phones, iPhone and Android.

### Desktop
- [ ] Console: no errors; `gsap` and `ScrollTrigger` defined; Three.js loads from jsDelivr
- [ ] `msea.js`, `ins.js` and `ocean.js` load `config.json` (network panel: status 200)
- [ ] Loader: navy screen, logotype, counter to 100%, fades on the hero's first frame
- [ ] A: logo, title, subtitle on two lines, button and cue; on scroll the text block travels with the logo and fades as it docks; the nav bar fades in
- [ ] Header logo 35 px tall when docked, at 1440, 1920 and 2560 wide
- [ ] "Explore the foundation" goes to J with the mark reveal
- [ ] Every transition A to O plays whole on one scroll and lands; a second scroll during it does nothing until the landing
- [ ] Scrolling back up reverses every step
- [ ] E: counter 01 – 03 above the items; three product screens orbit the sphere
- [ ] G: headline on two lines, "existing" ending line 1
- [ ] H: no cursor effect
- [ ] J: five labels inside their rings; › on 04 / 04 goes to K
- [ ] K: numbers 01 to 06 on labels and card titles; fast clicks on › move one card each; card 05 popups open on hover
- [ ] L: each trigger turns to its desk; scrolling steps Advisors, Firm Leadership, Operations & Finance, then M; turns between perspectives run without dropped frames
- [ ] Way back from M: one scroll lands on the room's centre view, from each perspective
- [ ] N: three cards open their articles; Back from an article lands on N
- [ ] O: "See us in action" opens Contact
- [ ] Nav, menu, footer and deep links (`home.html?go=M`, `?gok=3`) work without `?ax-dev`
- [ ] Large screens (1920 × 1080, 2560 × 1440): stage scales up; nav, logo, K and L labels and L triggers keep their 1440 size
- [ ] Reduced motion on (OS setting): static layout, `data-ax-mode="static"`
- [ ] WebGL off (browser flag): static layout, logo visible in the header
- [ ] Static layout, K to O (reduced motion on, WebGL off; desktop and mobile): not checked in design. Check what each section shows and report to the team

### Mobile (390 × 844; also 360 × 640, 375 × 667, 393 × 852, 430 × 932)
- [ ] Menu: groups open one at a time; each link closes the menu and lands on its section or K card; Contact us opens Contact
- [ ] A: group centred; title in three lines
- [ ] A to E and each E step: one swipe, one step; no bounce back; no skip
- [ ] H and I: text left aligned
- [ ] J: no section title; every label inside its circle; › on 04 / 04 goes to K
- [ ] K: card 01 shows "Deploy on your terms"; › on 06 / 06 goes to L
- [ ] L: drag looks around; tap opens the card; scrolling steps the three perspectives, then M; "Swipe to look around" never shows outside the room
- [ ] Way back from M: one swipe lands on the room's centre view
- [ ] M: the whole column scrolls; N only after the column's end
- [ ] N: carousel swipes one card; "Explore insights" below the cards on every phone
- [ ] O: content centred
- [ ] Footer: one column
- [ ] Fast swipes never skip a section

### Subpages
- [ ] Header: logo 35 px on desktop, as on the homepage; header stays on scroll (navy, thin line, 120 px)
- [ ] Nav, menu and footer links reach every page and every homepage section
- [ ] In-page links glide to their section and land under the header
- [ ] Legal: tabs, arrow keys between tabs, `legal.html#terms` opens Terms
- [ ] Forms: required fields checked (no sending until a destination exists)
- [ ] Mobile layouts on each page

## 6. Subpages

Each page uses the homepage header, menu and footer, with no hero scene.

### Pages
| Page | File | Notes |
|---|---|---|
| Architecture | `architecture.html` | The page shows the "How the Foundation Works" flow. The file also holds six hidden diagram sections (`section.adg`, `data-dg` A to F): not shown, not part of the build |
| Deployment Options | `deployment.html` | Sliding gold process bar, hidden at 900 px and below |
| Insights | `insights.html` | Featured RIA Market Monitor and five article cards |
| Articles | `insights-astraeus-launches.html`, `insights-open-architecture.html`, `insights-architecture-before-autonomy.html`, `insights-ai-native-begins.html`, `insights-ai-rewrites-scale.html` | Article pages |
| RIA Market Monitor | `ria-market-monitor-2026.html` | |
| About Us | `about.html` | Images in `about/`; one placeholder headshot (section 7) |
| Careers | `careers.html` | Introduce Yourself form |
| Roles | `role-aie.html`, `role-csl.html`, `role-fddm.html`, `role-fde.html`, `role-sdr.html`, `role-seae.html` | Apply card above the description on mobile, below on desktop |
| Contact | `contact.html` | Form |
| Legal | `legal.html` | Privacy Policy and Terms of Service tabs |

### Setup
1. Each subpage loads the same fonts as the homepage, `astraeus-hero.css`, then `sub.css`, and `ax-sub.js` before `</body>`. No GSAP, Three.js or `config.json`.
2. Page content is plain HTML with inline styles and `sub.css` classes. Rebuild it in Webflow from each file.
3. Replace the file links (`home.html?go=…`, `contact.html` and so on) with the Webflow slugs; keep `?go=` and `?gok=` on links into the homepage.

### Behaviour (`ax-sub.js`, `sub.css`)
- **Header:** the homepage header in its docked state: logo 35 px tall on desktop, centred on the 120 px header line; the nav bar centred on the logo; the menu button on mobile. The header stays on scroll (navy `#001334`, 1 px line `rgba(255,255,255,.08)`). In-page anchors land under it (`scroll-padding-top`).
- **Nav dropdowns and menu:** as on the homepage.
- **Hover and press states:** cards and bars 0.45 s in, 0.35 s out, `cubic-bezier(.45,0,.2,1)`; gold pill hover `#BB8F46`, pressed `#A8813F`; outline pills a 6% wash on hover, 12% pressed; navy pill hover `#0A2453`, pressed `#000F29`; text links with an arrow: underline grows from the left, arrow moves 4 px; article card image scales to 104% over 0.6 s.
- **Forms:** navy border on hover, 2 px gold focus ring, red border on an invalid entry once used; the browser's required-field messages on submit. Nothing is sent.
- **Legal:** tabs ease over 0.2 s; arrow keys move between tabs; `legal.html#terms` opens Terms; the "On this page" list highlights the section in view and stays in view beside the text on desktop.
- **Focus ring:** 2 px gold, 4 px offset.
- **In-page links** glide to their section; off with reduced motion.
- **Dividers:** a 1 px line above the footer on Architecture and RIA Market Monitor, as on Deployment Options.

## 7. Open items

- **Config path:** `msea.js`, `ins.js` and `ocean.js` fetch `config.json` from the page's own path (section 2, step 3). On Webflow the config sits on another host. Either serve `config.json` at the page's path, or these three modules read `data-ax-config`: development's choice.
- **Forms:** `ax-sub.js` stops the submit on every form (Contact, Careers, the six roles); nothing is sent. Connect each form to its destination.
- **Article and RIA images:** the five article pages and the RIA Market Monitor page load their images from the current site's Webflow CDN (`cdn.prod.website-files.com`). Move them into the new site's assets.
- **Placeholders to replace:** About Us, the "Headshot" placeholder for Phill Rosen. Legal: `<COOKIE_NOTICE>` (twice, Privacy Policy), the three blanks "__________" (Terms, section 15) and the line "You have surpassed your 1 policy limit. Please upgrade to publish additional policies." (Terms, section 11).
