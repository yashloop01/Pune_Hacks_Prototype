# 🛡 SafeRoute — Safer Journeys, Stronger Communities

> **Pune Hacks 2026 · PS 01 (Women Safety) + PS 02 (SakhiCare) · Zero build tools · Runs instantly in any browser**

[![Live Demo](https://img.shields.io/badge/Open%20Locally-localhost%3A8787-0071E3?style=for-the-badge&logo=googlechrome&logoColor=white)](http://localhost:8787/)
[![GitHub](https://img.shields.io/badge/Repo-Pune__Hacks__Prototype-181717?style=for-the-badge&logo=github)](https://github.com/yashloop01/Pune_Hacks_Prototype)
[![License](https://img.shields.io/badge/License-MIT-16A34A?style=for-the-badge)](LICENSE)
[![WCAG AA](https://img.shields.io/badge/Accessibility-WCAG%20AA-D97757?style=for-the-badge)](https://www.w3.org/WAI/WCAG2AA-Conformance)

---

## 📋 Table of Contents

1. [Mission & Problem Statements](#-mission--problem-statements)
2. [Live Demo — Run in 10 Seconds](#-live-demo--run-in-10-seconds)
3. [Project Structure](#-project-structure)
4. [Feature Walkthrough](#-feature-walkthrough)
5. [Design System](#-design-system)
6. [Accessibility & Inclusion](#-accessibility--inclusion)
7. [Scoring Engine](#-scoring-engine)
8. [Google Maps Integration](#-google-maps-integration)
9. [Data & Privacy](#-data--privacy)
10. [SaaS Sustainability Model](#-saas-sustainability-model)
11. [Responsible Design Guardrails](#-responsible-design-guardrails)
12. [Commits & Development Log](#-commits--development-log)

---

## 🎯 Mission & Problem Statements

### Core Challenge (80%) — PS 01: Women Safety & Public Spaces

**"SafeRoute: Safer Journeys, Stronger Communities"**

Women commuters in Pune — students, working professionals, daily transit users — face real, documented safety challenges: unlit streets, broken footpaths, inaccessible transit stops, and persistent harassment hotspots. SafeRoute addresses this through:

- **Transparent, preference-weighted route scoring** that never promises "100% Safe" — only honest, community-verified condition scores (0–100).
- **Real-time hazard penalties** from verified community reports that decay over time and are removed the moment an institution marks an issue as Fixed.
- **Day vs. Night mode** that dynamically shifts scoring weights — lighting and isolation matter far more after dark.
- **Accessibility-first design** so users with disabilities, low-bandwidth connections, or non-English literacy are fully served.

### Embedded Innovation (20%) — PS 02: SakhiCare (Continuity of Care & Opportunity)

Woven organically into the commuter workflow — not bolted on:

- **Verified Clinics & Help Points**: 6 real Pune resources (Sakhi Centres, 24/7 pharmacies, NGOs, police booths) with official verification sources and last-updated dates.
- **Commute-Scored Skilling & Work Hubs**: 5 verified Pune career/skilling centres shown with live Day & Night Condition Scores, and a one-click "Plan SafeRoute Here" button that loads the hub as the map destination.

---

## 🚀 Live Demo — Run in 10 Seconds

**Prerequisites:** Python 3 installed (comes pre-installed on most systems).

```bash
# 1. Clone or open the Prototype folder
cd "Pune Hacks/Prototype"

# 2. Start a local static server (zero install needed)
python -m http.server 8787

# 3. Open in Chrome
# → http://localhost:8787/
```

> **No npm. No webpack. No build step. No API key required.**
> Google Maps works out-of-the-box via the free keyless embed fallback.
> Optionally paste a Google Maps Embed API key via the **🗺 Maps Key** header button for waypoint-based direction previews.

---

## 📁 Project Structure

```
Prototype/
├── index.html     # Full semantic HTML5 — all views, modals, aria landmarks (613 lines)
├── styles.css     # Complete design system — tokens, components, responsive (1,029 lines)
├── data.js        # Seed data, scoring engine, I18N strings, localStorage helpers (449 lines)
├── app.js         # All application logic — zero dependencies (1,242 lines)
├── .gitignore     # Standard ignores for Node, Python, editors
└── README.md      # This file
```

**Total payload (unminified):** ~110 KB HTML+CSS+JS · **Lite Mode strips it to ~38 KB** (text-first, no iframes or heavy effects).

---

## 🗺 Feature Walkthrough

### 1 · Preference-Weighted Route Engine

Select **Origin → Destination** from 6 real Pune landmarks (or type a custom address), pick **Travel Mode** (Walking / Accessible Transit / Driving), toggle **Day ☀️ / Night 🌙**, and activate any combination of 5 preference chips:

| Chip | What it boosts |
|------|---------------|
| 💡 Well-Lit Streets | Lighting sub-score weight |
| 🏪 Active Public Areas | Active Areas sub-score weight |
| 🚇 Accessible Transport | Transit accessibility weight |
| ♿ Step-Free Footpaths | Footpath accessibility weight (doubles hazard penalty for broken footpaths) |
| 🏥 Near Verified Help Points | Help-point proximity weight |

Click **🔍 Compare Routes** → 3 distinct route cards appear, sorted by **Condition Score (0–100)**, each with:

- Animated SVG score ring (green ≥75 / amber ≥50 / red <50)
- Transparent condition pills explaining _why_ the score is what it is
- ETA for the selected travel mode
- **🟢 Start Journey** · **🗺 Google Maps ↗️** · **🔊 Listen** buttons

#### The 3 Pune Route Corridors

| Route | Via | Best For |
|-------|-----|----------|
| **A — Well-Lit Arterial** | FC Road / JM Road Main Stretch | Pedestrians, daytime & evening |
| **B — Accessible Transit Feeder** | Shivajinagar Metro + PMPML Bus Corridor | Step-free needs, transit commuters |
| **C — Direct Inner Shortcut** | Model Colony Inner Lane | Fastest ETA (daytime only recommended) |

---

### 2 · Live Journey Companion Simulator

Clicking **Start Journey** opens an Apple-style in-page simulator:

- **4 contextual checkpoints** with animated progress bar and ETA countdown
- **[Play] [Pause] [Next] [Reset]** simulation controls + ⚡ **15s Judge Demo Mode** toggle
- **🔊 Read Checkpoint Aloud** using the Web Speech API (en-IN voice)
- **🔔 Silent Safety Check-In Timer** (25 min) — if missed, shows a simulated escalation alert to the trusted contact
- **👥 Trusted Contact Sharing** — select contact, explicit consent checkbox, auto-expiry (30 min / 1 hour / Until Arrival), copy link, **Revoke Access Immediately**
- **📝 Quick Incident Note** — private, localStorage-only, with per-note auto-delete retention selector
- **📄 Offline Pocket Card** — printable/copyable text card with route summary + emergency helplines (112 / 1091 / 181 / 100 / 108)
- **🧭 Navigate Live in Google Maps ↗️** — opens real Google Maps navigation with origin, destination, and preferred waypoint pre-filled

---

### 3 · Community Reports (PS 01)

Pre-seeded with **12 realistic Pune street reports** across 3 corridors:

**Report categories:** Broken Streetlight · Harassment Hotspot · Broken Footpath · Isolated Stretch · Inaccessible Transit Stop

Each report card shows:
- ✅ **Community Verified** or ⏳ **Pending Moderation** badge
- **Expiry countdown** (7 / 14 / 30 days, auto-computed)
- **+1 Confirm** button → instantly recalculates all route scores above
- **🚩 Flag** button → moves report to Institutional Moderation Queue

**+ Report Street Condition** modal collects: Category, Corridor, Severity, Auto-Expiry Window, Optional Note — with a prominent **Zero-PII notice**.

---

### 4 · Verified Clinics & Help Points (PS 02 SakhiCare)

6 verified Pune resources — every card displays:

| Field | Example |
|-------|---------|
| Verification Source | "Verified via PMC Health Directory" |
| Last Updated | "Nov 2026" |
| Hours | "24/7" or specific hours |
| Helpline | Direct phone number |
| Services | Bulleted list |
| Next Steps | Plain-language support pathway (non-diagnostic) |

Buttons: 🗺 **Preview on Map** (loads location in map panel) · ↗ **Directions** (opens Google Maps search).

> ⚠️ **Non-diagnostic guarantee:** Every entry is a referral to verified professionals — no medical advice is given or implied.

---

### 5 · Commute-Scored Skilling & Work Hubs (PS 02 SakhiCare)

5 verified Pune return-to-work / skilling centres including government schemes, corporate re-entry programs, NGO accelerators, and MSME support hubs. Each shows:

- **☀️ Day Score / 🌙 Night Score** (live-computed using the same route engine)
- Programs offered as colour-coded tags
- **🗺 Plan SafeRoute Here** → one click sets the hub as the map destination

---

### 6 · Discreet Incident Vault (Local-Only)

A completely **private**, localStorage-only incident documentation tool:

- Log timestamped notes — never uploaded, never attached to any public feed
- Per-note **auto-delete retention** (24h / 7d / 30d / Keep Until Deleted)
- **📤 Export JSON/TXT** per note (share with authorities only when _you_ choose)
- **🗑 Wipe All Local Records Now** — single-tap nuclear delete

---

### 7 · Anonymized Institutional SaaS Dashboard

Switching to **"Civic & Institutional Dashboard"** reveals an executive operations portal (**zero commuter PII**):

#### Partner Filters
All Partners · 🎓 Campuses (SPPU) · 💼 Employers (IT Parks) · 🏛 Civic Bodies (PMC) · 🚌 Transport (Metro/PMPML)

#### 5 Live KPI Cards

| KPI | Tracks |
|-----|--------|
| ✅ Verified Reports Resolved | Increments when ticket marked Fixed |
| ⏱ Average Time to Action | Days from report to fix |
| 🔥 Repeat Hotspot Hotspots Addressed | Decrements when repeated hotspot fixed |
| 📈 Commuter Confidence Index | % — rises with each fix |
| 🤝 Verified Support Referrals Accessed | PS 02 synergy metric |

#### Infrastructure Cluster Queue
Reports auto-clustered by corridor + hazard type. Status dropdown: **Reported → Acknowledged → Fixed**.
Marking **Fixed** simultaneously:
1. Removes the hazard penalty from live commuter route scores
2. Increments "Reports Resolved" KPI
3. Decrements "Repeat Hotspots" KPI (if 3+ corroborations)
4. Boosts "Confidence Index" by 2 points

#### Community Moderation Queue
Approve → activates report on commuter map · Dismiss → prevents spam/abuse

#### Corridor Infrastructure Readiness Chart
SVG bar chart comparing Lighting / Footpath / Transit across 3 Pune corridors.

---

## 🎨 Design System

Blending **Anthropic's warm editorial calm**, **Apple's frosted glass depth**, and **Google's effortless clarity**:

| Token | Value |
|-------|-------|
| Page Canvas | `#FAF9F5` + warm terracotta radial glow |
| Terracotta Accent | `#D97757` |
| Frosted Cards | `rgba(255,255,255,0.92)` + `backdrop-filter: blur(18px)` |
| Primary Text | `#141413` |
| Secondary Text | `#5F5D57` |
| Primary Blue (Action) | `linear-gradient(135deg, #0071E3, #1A73E8)` |
| Emerald Green (Positive) | `linear-gradient(135deg, #16A34A, #22C55E)` |
| Light Green (Chips/Filters) | `#DCFCE7 bg · #15803D text · #86EFAC border` |
| Font Stack | `"Plus Jakarta Sans"`, `"Inter"`, SF Pro, system-ui |
| Border Radius — Card | `20px` |
| Border Radius — Pill | `999px` |
| Transition | `all 0.22s cubic-bezier(0.22, 1, 0.36, 1)` |
| Hover lift | `translateY(-2px)` |
| Press | `scale(0.97)` |

All text colours pass **WCAG AA contrast ratios**. `font-variant-numeric: tabular-nums` on all scores, timers, and distances.

---

## ♿ Accessibility & Inclusion

### WCAG AA + Assistive Technology
- Full semantic HTML5 landmarks: `<header>`, `<nav>`, `<main>`, `<aside>`
- **"Skip to main content"** link (visible on focus)
- `aria-live="polite"` regions on route scores, check-in timer, report list
- `role="tab/tabpanel/tablist"` on all tab systems
- Full **Tab / Enter / Space / Escape** keyboard navigation
- High-visibility `:focus-visible` outlines (3px solid blue, 3px offset)
- All buttons have `aria-label` or visible text labels

### Accessibility Toolbar (always visible)
| Control | Function |
|---------|---------|
| 🔊 Listen to Route | Web Speech API reads top route score, lighting status, help points, hazard alerts |
| A− / A / A+ | Root `rem` scaler (small / base / large) |
| ◑ High Contrast | Switches to ink/white high-contrast theme for low-vision users |
| ⏸ Reduced Motion | Disables all CSS transitions and animations |
| ♿ Step-Free | Global filter penalising broken footpaths and inaccessible transit |

### Low-Bandwidth Lite Mode (< 50 KB)
One-click toggle strips map iframes, heavy frosted shadows, and all backdrop-filter effects → text-first, turn-by-turn landmark & hazard view. Data Saver badge displays estimated payload.

### Multilingual (EN / हिंदी / मराठी)
Instant pill switcher translates all main headings, navigation, preference chips, disclaimers, journey buttons, and emergency helpline labels.

### Shared-Device Privacy — Quick Hide
One-tap **👁 Quick Hide** switches the entire screen to a neutral **"Pune Daily Weather & PMPML Bus Timings"** decoy page. A discreet bottom-right ↩ button restores SafeRoute instantly.

---

## ⚙️ Scoring Engine

```
FinalScore = Σ(W[k] × BaseScore[k]) − Σ(HazardPenalties)
```

**Where:**

- `W[k]` = normalised weight for each sub-score (Lighting, Active Areas, Accessible Transport, Footpath Access, Help Points)
- Weights shift dynamically: Lighting gets +75% weight at Night vs. Daytime
- Each active preference chip boosts its corresponding weight before normalisation
- `HazardPenalty = BaseWeight × (1 + 0.2 × min(confirmations, 5)) × max(0, 1 − ageDays / expiryDays)`
  - Broken Streetlight: weight **×2 at Night**
  - Broken Footpath: weight **×2 when Step-Free filter is active**
  - Harassment Hotspot: full weight **Day & Night**
  - Isolated Stretch: weight **×3 at Night**
  - Inaccessible Transit: weight **×2 when Accessible Transport chip is active**

**Scores are clamped to 0–100.** The disclaimer `"Condition scores reflect community-verified reports and public data—not a guarantee of safety."` is permanently visible in the UI.

---

## 🗺 Google Maps Integration

### Mode A — Official Google Maps Embed API v1 (when API key is provided)
```
https://www.google.com/maps/embed/v1/directions
  ?key=YOUR_KEY
  &origin=ORIGIN
  &destination=DEST
  &waypoints=PREFERRED_CORRIDOR
  &mode=walking|transit|driving
```
- Clicking Route A, B, or C **visibly redraws the exact Pune corridor** inside the embed
- Clicking "Preview on Map" for any clinic/hub loads it via `/place` mode

### Mode B — Free Keyless Fallback (default, zero config)
```
https://maps.google.com/maps
  ?saddr=ORIGIN
  &daddr=DEST
  &dirflg=w|r|d
  &output=embed
```
A dismissible badge: "Google Maps Free Preview • Add Embed API Key for Waypoint Preview"

### "Navigate Live in Google Maps ↗️"
Opens Google Maps navigation directly in a new tab with pre-filled origin, destination, preferred waypoint, and travel mode:
```
https://www.google.com/maps/dir/?api=1
  &origin=…&destination=…&waypoints=…&travelmode=…&dir_action=navigate
```

---

## 🔐 Data & Privacy

| Data | Storage | Uploaded? |
|------|---------|-----------|
| Community reports | `localStorage` | Never |
| Route preferences | In-memory (session) | Never |
| Incident vault notes | `localStorage` | Never — user-controlled auto-delete |
| API key | `localStorage` | Never — browser-local only |
| Check-in status | In-memory | Never |
| Institutional dashboard | `localStorage` (seed) | Never |

**Zero PII on public reports.** Community report submissions contain only: Category, Corridor, Severity, Optional Note, Auto-Expiry. No username, device ID, IP, or location is stored.

**Trusted Contact sharing** requires explicit opt-in consent per trip, with a one-tap Revoke Access button.

---

## 💼 SaaS Sustainability Model

| Tier | Users | Cost | Features |
|------|-------|------|---------|
| **Free — Individual Commuter** | Women commuters, students, general public | 🆓 Free forever | Full route engine, journey simulator, community reports, clinics, skilling hubs, incident vault |
| **Institutional SaaS** | Campuses, employers, civic bodies, transport operators | Paid subscription | Anonymized dashboard, KPI tracking, moderation queue, infrastructure cluster management, corridor readiness analytics |

> The Institutional SaaS tier directly subsidises the free commuter experience — sustainability without compromising access.

---

## 🛡 Responsible Design Guardrails

1. **Never "100% Safe"** — Route condition scores always shown as 0–100 with the disclaimer: *"Condition scores reflect community-verified reports and public data—not a guarantee of safety."*
2. **Non-diagnostic** — Every clinic/NGO entry links to verified professionals. No medical advice is given or implied. All entries carry a Verification Source and Last-Updated Date.
3. **Zero PII on public reports** — Community submissions are category + corridor only. No identity data is ever attached.
4. **Explicit consent for trip sharing** — Checkbox required, auto-expiry mandatory, revoke available at any time.
5. **User-controlled data retention** — Vault auto-delete per-entry, plus global wipe.
6. **Hazard expiry** — All community reports have a mandatory expiry window (7–30 days). Their penalty decays linearly to zero as they approach expiry.

---

## 📝 Commits & Development Log

| Commit | Message | Files |
|--------|---------|-------|
| `d0a8888` | Initial commit | README, .gitignore |
| `423cca2` | Sync README.md and .gitignore | README, .gitignore |
| `402ab52` | feat: Add index.html — SafeRoute full semantic HTML5 structure | index.html |
| `90b21be` | feat: Add styles.css — Anthropic+Apple+Google design system, WCAG AA, responsive | styles.css |
| `a4ca162` | feat: Add data.js — seed data, scoring engine, I18N, localStorage helpers | data.js |
| `ffe0592` | feat: Add app.js — full app logic, journey sim, scoring, dashboard, vault, speech | app.js |
| `latest`  | docs: Detailed README with full feature documentation | README.md |

---

## 👨‍💻 Author

**YASH** · `yash.loop01@gmail.com`
Pune Hacks 2026 · Team Prototype

---

> *"Safe travel is not a privilege — it's a right. SafeRoute is a step toward making it real."*

