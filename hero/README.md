# Astraeus homepage: developer handoff

Version 7 Dec 2026 (`config.json` 2026-12-06-g-45). Desktop, keyframes A to O and the footer. Mobile follows in a later handoff.

## Changes since the 11 Nov handoff

Replace all files: `astraeus-hero.js`, `astraeus-hero.css`, `config.json` and the page structure (`reference.html`). `astraeus-logo.svg` is unchanged. New files: `lm.js`, `msea.js`, `ins.js`, `ocean.js`, `eexp.js`, `axflow.js`, `axps/*.css` (29 files), `soc-badge.png`, `ins-kf1.jpg` to `ins-kf3.jpg`.

- **New sections after J:** K (products and capabilities), L (who we serve, the room), M (Trust & Security), N (Insights), O (contact), then the footer.
- **New nav bar:** from the docked logo onwards, with section links and dropdowns. The menu button and its overlay show below 768 px only.
- **New loader** on page load.
- **Sections A to J:** final copy, type and buttons from Sara's Figma, and the QA fixes since 30 Nov. The claims are out of the sequence (`story.claimsOn` 0).
- **New rule across the page:** one scroll, swipe or key press plays a whole transition at its set length. The next keyframe is reached only after the landing.
- **Way back from M into the room:** locked as built. Section 4 lists the parts that must stay.
- **New fonts:** Public Sans 600 and 700, Inter 400 to 700, Gelasio 700 (the K product screens).
- **Placeholders:** the three N article cards (text and images).

The QA summary for this handoff is the Claude Doc "Astraeus homepage, desktop: QA list, changes since Monday 30 Nov".

## 1. What you receive

| File | Purpose | Where it goes |
|---|---|---|
| `astraeus-hero.js` | Behaviour bundle: 3D scene, scroll sequence A to O, text timing, header, nav bar, footer links, fallbacks | You host it |
| `config.json` | All tuned values for the sequence. Edit only on Krispin's instruction | You host it next to the bundle (see section 2, step 3) |
| `lm.js` | L to M: the room's particles turning into the sea, both ways | You host it next to the bundle |
| `msea.js` | M, N and O sea; M copy and layout | You host it next to the bundle |
| `ins.js` | N: title, subline, three cards, button | You host it next to the bundle |
| `ocean.js` | O: copy, button and the footer move | You host it next to the bundle |
| `eexp.js` | E product screens orbiting the sphere | You host it next to the bundle |
| `axflow.js` | Cursor trail for the M, N and O sea. Imported by `msea.js` and `ocean.js` | Same folder as `msea.js` and `ocean.js` |
| `reference.html` | The page structure to rebuild: every element, its class, its `data-ax` attribute, the accessible names and the final copy for A to L and the footer. Authoritative for structure and copy | Reference for the Webflow build |
| `astraeus-logo.svg` | Current logo (1226 × 234). Paste its paths into the logo Embed | Inside the `logo` link |
| `astraeus-hero.css` | Styles for the classes in `reference.html` | Rebuild as Webflow classes, or paste into page custom code |
| `axps/*.css` | Styles of the K product screen collages (29 files) | Page custom code, in the order of `reference.html` |
| `soc-badge.png` | M SOC 2 badge | Same folder as `msea.js` |
| `ins-kf1.jpg` to `ins-kf3.jpg` | N card images (placeholders) | Same folder as `ins.js` |
| `README.md` | This file: setup, attribute contract, QA checklist | |

Live prototype: the Astraeus Hero Prototype artifact. It runs these files inside its own shell page, which is not part of the build.

## 2. Setup in Webflow

1. **Fonts.** Add Space Grotesk 300 and 700, Public Sans 400, 600 and 700, Inter 400, 500, 600 and 700, and Gelasio 700 (Google Fonts). Outside Webflow: `https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;700&family=Public+Sans:wght@400;600;700&family=Inter:wght@400;500;600;700&family=Gelasio:wght@700&display=swap`.
2. **GSAP.** Enable Webflow's built-in GSAP with the ScrollTrigger plugin. Outside Webflow, load GSAP 3.12.5 and ScrollTrigger before the bundle (see the comment in `reference.html`). The bundle uses `window.gsap` and `window.ScrollTrigger` and waits up to 5 seconds for both.
3. **Host the files.** Put every script, `config.json`, `soc-badge.png` and the `ins-kf` images in one folder on one host.
   - The modules import each other by relative path (`msea.js` and `ocean.js` import `./axflow.js`).
   - `astraeus-hero.js`, `msea.js`, `lm.js`, `ins.js` and `ocean.js` are ES modules. If the host is not the site's own domain, it must send `Access-Control-Allow-Origin` for the site's domain.
   - `astraeus-hero.js`, `msea.js` and `ocean.js` import Three.js r160 from `cdn.jsdelivr.net`. Allow that host if the site has a content security policy.
   - **Config path.** `astraeus-hero.js` reads the config from `data-ax-config` (step 6). `msea.js`, `ins.js` and `ocean.js` fetch `config.json` from the page's own path. If that fetch fails, they run on their code defaults. These differ from `config.json` for the O ending (`trustSecurity` `seaOCam1`, `seaBrk0`, `seaBrk1`, `seaBrkKeep`, `seaBrkB`) and the N cards (`insights` `nSideA0`, `nSideA1`, `nCardInUp`). See section 6.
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
7. **Styles.** Rebuild `astraeus-hero.css` as classes, or paste it into the page head inside a `<style>` tag. Add the 29 `axps/*.css` files in the order of `reference.html`, before `astraeus-hero.css`. The bundle writes positions, opacity and some sizes inline at runtime. Webflow styles set the starting state only.
8. **Do not include** `tsec.js` (the old M slabs, loaded only with `trustSecurity.mSea` 0).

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
- **Menu markup.** The menu holds a `nav` element with a `ul` list of `li > a` links, classes `ax-menu-nav` and `ax-menu-list`. The bundle sizes the `nav`, and a click on the menu background, the `nav` or the `ul` closes the menu.
- **Menu logo.** Do not add a logo inside the menu. The bundle copies the page logo SVG into it (class `ax-menu-logo`).
- **Claims.** The markup stays: the three claims sit in one row div with class `ax-claims-row`. `story.claimsOn` 0 keeps them out of the sequence.
- **Line breaks.** A " / " in the copy below is a line break (`<br>`) inside the same element.
- **Figures.** Each figure's text is its final value ("100+ hrs", "75%", "70%"). The bundle counts up from 0.
- **Fallback.** The fallback div carries the HTML `hidden` attribute. Leave it empty, or put a still image in it: the bundle shows it only in the static layout.
- **Footnote markers.** Each claim line ends with `<sup class="ax-fn">*</sup>`. Keep it inside the `claim-line` paragraph.
- **J step blocks.** The four step blocks are direct children of the card, in step order, each with `data-ax-step` 1 to 4. Keep the class `ax-diff-block`.
- **K cards.** Six cards with `data-ax-k` 0 to 5 (capabilities 01 to 06), each with its collage in `k-shot` (`data-ax-k-shot` with the same number). Keep the page order of `reference.html`. The numbers 01 to 06 in the card titles come from the styles.
- **L perspectives.** Three blocks in `l-zones` with `data-ax-l` 0 (Firm Leadership), 1 (Operations & Finance), 2 (Advisors). Each holds an H3, `p.ax-l-line` and `p.ax-l-body`.
- **Nav and footer links.** `data-ax-go` (a keyframe letter) goes to that section. `data-ax-gok` 1 to 6 goes to that K capability. `data-ax-ph` marks a placeholder link that does nothing until its page exists.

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
| `nav` | `<nav>`, class `ax-nav`, `aria-label="Main"` | Links Platform (J), Product dropdown (Product overview to K, then capabilities 01 to 06), Who We Serve (L), Trust & Security (M), Resources and Company dropdowns, Contact us pill. Shown from 768 px up; fades in with the docked logo |
| `menu-toggle` | Button, `aria-label="Open menu"` | `aria-controls` = menu id, `aria-expanded="false"`. Shown below 768 px only |
| `menu` | Full-screen overlay div, `id="ax-menu"` | `role="dialog"`, `aria-modal="true"`, `aria-label="Site menu"`, HTML `hidden` attribute |
| `menu-close` | Button inside the menu, `aria-label="Close menu"` | |

### Hero (inside root)
| `data-ax` | Element | Extra attributes |
|---|---|---|
| `hero-statement` | H1 | |
| `hero-sub` | P, subheader | |
| `cta-scroll` | Button "Explore the Foundation" (white pill, `ax-btn`) | `data-ax-target="J"` |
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
| `k-learn` | "Learn more" link in card 0 | `aria-label="Learn more about the Astraeus foundation"`. Placeholder until its page exists |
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
| `footer` | `<footer>`, body level after `main` | Logo link (`data-ax-go="A"`), address, copyright, LinkedIn, Contact us pill; `nav` "Footer" with columns Platform, Product, Who We Serve, Trust & Security (links), Resources and Company (headings) |

### Copy
- A: H1 "AI-Native Infrastructure / for Wealth Management"; subheader "Connect your data, documents and operating rules in one managed foundation."; button "Explore the Foundation"; cue "Scroll to explore".
- C: question "What could your firm become / if it could think as one?".
- E: title "More Time for Clients Means More Capacity for Growth"; copy blocks:
  1. H3 "Make Every Client Conversation More Informed"; P "Astraeus connects household information, documents, and relationship history so advisors have the context they need before each conversation."
  2. H3 "Spend Less Time on Recurring Work"; P "Automate routine workflows using your firm’s rules and give your team a clear view of what needs attention."
  3. H3 "Grow Without Adding Complexity"; P "Put the same connected data to work across billing, research and client service as your firm expands."
- Claims (out of the sequence, `story.claimsOn` 0; the markup stays):
  1. Figure "100+ hrs"; line "Potential time returned to your firm each week*"
  2. Figure "75%"; line "Less time spent on recurring work*"
  3. Figure "70%"; line "Less administrative time per client request*"
- What we do: "We connect your data, documents, and operating rules into one managed foundation that powers how your firm operates."
- Problem: H2 "Disconnected Data Creates Work Before the Work"; P "Client records, investment data, documents, and business rules are scattered across systems."; P "Before a client review, billing run, or investment decision, your team has to reconcile records and piece together the full picture. As your firm grows, that effort grows with it."
- Solution: H2 "One Connected Foundation, / Built the Way Your Firm Operates"; P "Astraeus organizes your firm’s data around the households, entities, accounts, investments and rules that connect it. Analysis and workflows use that shared context, so each team can build on work already done. Start alongside your existing systems and expand around the priorities that matter to your firm."
- Differentiators: title "One Connected Foundation, Built the Way Your Firm Operates"; steps:
  1. H3 "Turn Unstructured Data / into Structured Data"; P "Astraeus turns statements, spreadsheets, and other documents into structured records using vision models and document-specific schemas. Each result is linked to its source, with uncertain information flagged for human review."
  2. H3 "Give Connected Information Your Firm’s Context"; P "Connect households, entities, accounts and advisors using your firm’s definitions and operating rules. Carry that context into questions, calculations, and recurring workflows."
  3. H3 "Connect the Systems / You Already Use"; P "Bring data from custodians, portfolio systems, CRM and your existing warehouse into a managed environment through a bidirectional integration framework. Keep the tools that work for your team while establishing shared records with data lineage for analysis and workflows."
  4. H3 "Build On an Open Platform"; P "Work in Astraeus, connect your existing applications and AI tools, or build your own through APIs and MCP. Our open platform gives your team access to the same APIs that power Astraeus, with role-based access controls governing who can see and use your firm’s data."
- K title: H2 "Put Your Connected Foundation Into Action"; P "Astraeus brings shared data and context into the work your firm does every day, helping teams prepare for client conversations, manage operations, and investigate investments while keeping people in control of decisions."
- K cards (`data-ax-k` 0 to 5 = 01 to 06):
  1. H3 "Foundation"; lead "Managed infrastructure built for your firm."; P "Connect source systems through bidirectional integrations to a managed data lake, warehouse, and graph and vector databases. A configurable ontology organizes your firm’s data, relationships, and operating rules, with lineage back to the source."; P "Vision models turn documents into structured records, and deterministic tools handle calculations and entity resolution. Use Astraeus apps, connect existing tools, or build your own with versioned APIs, MCP, and role-based access."; P "Deploy on your terms. Choose a shared environment, dedicated infrastructure, or your firm’s private cloud. Astraeus manages the platform, with hosting, access, and model providers configured to your requirements."
  2. H3 "Client & Account Management"; lead "See the relationship behind the accounts."; P "Bring households, entities, accounts, documents and activity into a shared client record. Give advisors and operations the context to understand the relationship and coordinate the next step."; bullets: "Households, entities, linked accounts and documents."; "Prospect pipelines, activity history and shared tasks."; "Custom fields, record views, imports and permissions."
  3. H3 "Reporting & Client Experience"; lead "Show clients the full picture."; P "Bring holdings, allocation, performance and account activity into reports built around the client relationship. Keep the underlying records and reporting dates clear so the conversation can focus on what the information means."; bullets: "Flexible reporting periods, groupings and portfolio views."; "Branded review packs, PDF exports and dated report history."; "Client access to reports and documents."
  4. H3 "Advisor Productivity"; lead "Start the conversation with the context in hand."; P "Bring client information, meeting context and follow-up work into the advisor’s day. Help the team prepare for reviews, capture what matters and coordinate what happens next."; bullets: "Meeting briefs, transcription, summaries and shared notes."; "Connected email and calendars, with follow-up drafts for review."; "Shared tasks and proposed client-record updates."
  5. H3 "Lens — Natural / Language Analytics"; lead "Get answers you can trace back to the evidence."; P "Ask about firm data and documents in plain English. Connect holdings with investment research, examine fee exceptions or explore the business. Inspect source records and calculations, save the analysis and share the result with the right team."; bullets: "Firm, client and investment questions grounded in connected data."; "Source records and calculations behind each answer."; "Saved analyses, refreshable views and dated report snapshots."
  6. H3 "Digital Workers / & Workflows"; lead "Make recurring work easier to run and review."; P "Apply your firm’s rules to supported workflows, from billing and fee review to advisor compensation and research. Digital workers help analyze information and surface exceptions; your team reviews results and controls the next step."; bullets: "Billing and fee review with traceable calculations."; "Advisor compensation with firm-specific rules."; "Research and exception analysis with evidence for review."
- K card 01 button: "Learn more" (`k-learn`).
- L title: H2 "A More Valuable Firm, From Every Perspective"; P "Growth depends on what your people have time to do. / Give them more room to lead, solve problems, and serve clients."
- L perspectives (`data-ax-l`):
  - 0: H3 "Firm Leadership"; line "Grow without multiplying the overhead."; body "See what drives profitability and where the business is stretched. Give your teams the capacity to take on more clients and complexity, with a clearer view of when and where to invest."
  - 1: H3 "Operations & Finance"; line "Focus your time where it’s needed most."; body "Your team’s expertise belongs in the decisions, not the reconciliation. Recurring processes follow your firm’s rules, with exceptions flagged for review alongside supporting records and calculations. Your team can investigate issues and make informed decisions without retracing every step."
  - 2: H3 "Advisors"; line "Start every interaction further ahead."; body "Spend less time piecing together a client’s financial life and more time helping them navigate it. Walk into each meeting with the household’s full picture, room for better questions, and a clear path from advice to follow-through."
- M (in `msea.js`, `COPY`): title "Protect Your Data & Control How It’s Used"; subtitle "Choose how the platform is deployed, who can access firm data, and where your team reviews AI-assisted work."; SOC 2: "SOC 2 Type II", "Security and data protection controls undergo independent examination."; column A: "Managed Deployment" ("Choose Astraeus-managed infrastructure or deployment within your firm’s private cloud."); "Monitoring & Support" ("Continuous monitoring, auditable logs, version history, and configurable retention."); "Human Oversight" ("Set review points for supported workflows and keep a record of all activity and changes."); column B: "Encryption" ("Protected firm data in transit and at rest."); "Access & Permissions" ("Control who can access data and use AI features through role-based permissions and tenant isolation."); "Data Privacy" ("Your data stays private. We do not use it to train or update AI models.").
- N (in `ins.js`): H2 "Insights"; P "Ideas for a more capable wealth firm. Practical perspectives on firm data, AI adoption and the work of delivering advice at scale."; button "Explore insights". Cards (placeholders, `ART`):
  - "Press" / "Astraeus Launches AI-Native Infrastructure for Wealth Management Firms" / "New platform to help advisory firms move beyond fragmented technology stacks and build intelligent, auditable,…" / "2 min read"
  - "Institutional Architecture" / "Open Architecture Was the First Principle. Open Weights Are the Second." / "Open architecture reshaped wealth management by separating advice from captive product shelves. Now the same p…" / "3 min read"
  - "Institutional Architecture" / "Architecture Before Autonomy: The Path To AI-Native Wealth" / "The transition from automation to agency in wealth management is not a feature rollout. It is a staged institu…" / "5 min read"
- O (in `ocean.js`): H2 "What Could Your Firm Do With More Capacity?"; P "Bring us a workflow your team wants to improve. We’ll show how Astraeus connects the data, supports the work and fits your operating model."; button "See us in action".

## 4. Behaviour summary

A to J behave as in the 11 Nov README, with the changes below.

- **Triggered transitions:** one scroll, swipe or key press plays the whole transition to the next keyframe. The keyframe after that is reached only after the landing. A swipe the other way during a transition is held until the landing (`zRevWait`, code default 1).
- **Fixed lengths:** every transition plays at its set length, whatever the swipe speed (`scroll.zSpeedOn` 0). M 3.2 s (back × 0.75), N 2.5 s, O 3.2 s, footer 1.4 s.
- **A, hero:** the title, subheader and button travel up with the logo as one block and fade as the logo docks. Scrolling up reverses it. "Explore the Foundation" goes to J.
- **E:** the sphere fits the screen, 24 px from the edges, at 0.9 of that size (`story.eGrowK`). The three product screens orbit the sphere and keep their size.
- **E4 to G:** one glide, no stops at either end; the turn is 148.5° (`story.fgTurn`).
- **H:** no cursor effect.
- **H to I:** one scroll plays the whole move: the knot forms with no pause, the loops sprout at their own pace, the text comes in before the ring completes.
- **J:** labels Clients, Accounts, Investments, People, Roles. 350 dots on the 550-dot layout (`jgLayoutDots`). On 03/04 a long connector points down-left.
- **J to K:** one scroll plays the move from the J card to the building.
- **K:** a particle building on a landscape that runs past the screen edges, with six numbered capability labels. The 01 Foundation trigger pulses in size every 2 s, with a white sweep round its label; the pulse stops while another label is hovered. A label, its trigger or the arrows open the capability card. A piece of a collage opens enlarged, with the close (X) button above it.
- **K to L:** the camera climbs the building into the room in one move.
- **L:** a room in particles with three perspectives, left to right Advisors, Firm Leadership, Operations & Finance. A trigger turns the camera to its desk and fades its text in.
- **L to M:** the room's particles travel into the sea and form it.
- **Way back from M into the room (locked):** scrolling up from M is one movement. The room forms while the camera travels, lands on the view the visitor left, and carries on to the centre view without stopping. The way down plays in reverse; each particle hands over to the room as it lands. The same holds after a nav or footer link, when scrolling up the moment M lands, and during a link's arrival: the way back waits until the link has landed (at most 4.5 s). The parts in `astraeus-hero.js` that must stay as built: `mGlide`, `mOvRun`, `mBackRun`, `mGlideId`, `mNavWait`, `mLeft` with `window.__axMLeftOK`, the room view kept and restored (`lSnap`, `lRestore`, `lHomeTo`), and the `goTo` run-once landing (`snap.goDone`). In `lm.js`: `window.__axLMRevOK`, `__axLMGate` and the live hand-over (`window.__axLLive`).
- **M:** the sea seen from above. Centred title and subtitle; SOC 2 with its badge on the left; two columns of three items. The items reveal dot, connector, dot: the left column top to bottom, then the right. Title and subtitle fade in place.
- **M to N to O:** one sea. The camera lowers and pulls back through N, then comes down to eye level in O. The wave lines break up into particles. On screens wider than 16:10 the O wave runs edge to edge.
- **N:** three cards in a fan. They follow N's progress both ways; going up they collapse 10% slower and slow down at the end.
- **O and footer:** the copy fades in while the particles settle. The sea thins out at the bottom as the footer rises.
- **Nav jumps:** a link to the next section scrolls smoothly. A jump of more than one section plays the mark reveal: a navy cover with the white A mark (0.35 s), an instant jump under it, a hold until the target draws steadily, then the A grows and the cover fades (0.7 s). Input is blocked meanwhile. Reduced motion: a plain cross-fade.
- **Scroll bar:** hidden (`scrollbarHide`, code default 1). Wheel, touch and keys scroll as before.
- **Cursor:** a trail replaces the ring. Particles are carried along the pointer's path and drift back; nothing moves while the pointer rests. Off in H. Same effect in the M, N and O sea.
- **Text over particles:** a navy text shadow on the letters (black in H). M copy, connectors and dots at 1.5× strength. Cards, labels with their own box, the footer and buttons have none.
- **Large screens (desktop):** the stage is laid out at screen / k and scaled by k = min(width / 1440, height / 900), from 1 to 1.6. K and L labels, L triggers and the nav keep their 1440 size. Sections without cards run full width; the J and K cards keep their band.
- **Loader:** navy screen with the white logotype and a gold counter 0 to 100%. It follows real loading and fades out (0.45 s) on the hero's first frame. It never holds longer than 12 s.
- **Fallbacks:** reduced motion, no WebGL or a low frame rate switch to the static layout, as in the 11 Nov README.

## 5. QA checklist

Desktop at 1440 × 900 unless noted. Compare against the live prototype. The Claude Doc QA list holds every change since 30 Nov, item by item.

- [ ] Console: no errors; `gsap` and `ScrollTrigger` defined; Three.js loads from jsDelivr
- [ ] `msea.js`, `ins.js` and `ocean.js` load `config.json` (network panel: status 200)
- [ ] Loader: navy screen, logotype, counter to 100%, fades on the hero's first frame
- [ ] A: logo, statement, subheader, button and cue; on scroll the text block travels with the logo and fades as it docks; the nav bar fades in
- [ ] "Explore the Foundation" goes to J with the mark reveal
- [ ] Every transition A to O plays whole on one scroll and lands; a second scroll during it does nothing until the landing
- [ ] Scrolling back up reverses every step
- [ ] E: sphere clear of the nav bar; three product screens orbit it; copy opens with no bump
- [ ] E4 to G: no stop at either end
- [ ] H: no cursor effect
- [ ] H to I: no pause at the knot; text in before the ring completes
- [ ] J: five labels; no line breaks when the cursor pushes circles; 01 to 02 glides
- [ ] K: numbers 01 to 06 on labels and card titles; Foundation pulse every 2 s; landscape past the screen edges; enlarged screenshot with the X above it; no label shake
- [ ] K to L: one camera move, no reversal
- [ ] L: each trigger turns to its desk; text fades in with no bump
- [ ] L to M: the room's particles form the sea; no jump
- [ ] Way back from M, from each of the three L perspectives: one movement to the centre view, no stop, no jump
- [ ] Way back from M after a nav link to M pressed in the room; after a footer link; scrolling up the moment M lands; scrolling up during a link's arrival: one movement each time, no jump
- [ ] M: title and subtitle fade in place; dot, connector, dot reveal, left column then right; connectors not covered by dot shadows
- [ ] M, N, O: floating particles stay on the surface while the camera moves; no blinking
- [ ] N: cards come in and collapse the same way both directions; gaps between cards do not darken them; no shake at the bottom edge
- [ ] O: camera at eye level; wave lines break into particles; wave edge to edge at 3440 × 1440
- [ ] Footer: sea thins at the bottom; no divider flash scrolling up; links go to J, K, L, M; placeholder links do nothing
- [ ] Nav: links and dropdowns go to their sections; jumps of more than one section play the mark reveal
- [ ] Large screens (1920 × 1080, 2560 × 1440, 3440 × 1440): stage scales up; nav, K and L labels and L triggers keep their 1440 size; J and K cards keep their band
- [ ] Short windows (1280 × 600, 1366 × 650, 1440 × 760): no text overflow, no overlap with the header band
- [ ] Reduced motion on (OS setting): static layout, `data-ax-mode="static"`
- [ ] WebGL off (browser flag): static layout, logo visible in the header

## 6. Open items

- Config path: `msea.js`, `ins.js` and `ocean.js` fetch `config.json` from the page's own path (section 2, step 3). On Webflow the config sits on another host. Either serve `config.json` at the page's path, or these three modules need to read `data-ax-config`. Krispin to decide.
- Static layout: how K to O show in it is not checked.
- N article cards: placeholder text and images.
- Pages that do not exist yet (Contact us, Architecture, Deployment Options, Insights, About Us, Careers, Legal, "Learn more", "Explore insights", "See us in action"): `#` links.
- Product screens light or dark: Sara to get a decision. A palette swap in the mobile pass if it changes.
- Mobile: next handoff.
