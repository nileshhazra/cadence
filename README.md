# Cadence — 6-Month Transformation & Anti-Drift PWA

A Liquid Glass Progressive Web App (React, TypeScript, Vite, Tailwind CSS) designed as a personal daily operating system for **January – July 2027**: hybrid work rhythm, Databricks + AI roadmap (Data Engineer Associate, Generative AI Engineer Associate, Data Engineer Professional, No-AI coding), Sunday scorecards, and an interactive **SOS / Anti-Drift rescue protocol**.

## Features

1. **Today (Daily Rhythm)** — Day-type switcher (`Office`, `WFH`, `Weekend`) with automatic day-of-week suggestion, Apple Fitness–style progress ring, streak counter, tap-to-complete glass cards, custom daily tasks, and **Post-Travel Re-entry Mode** (20-min "just show up" rule).
2. **SOS / Anti-Drift** — Warm amber/coral rescue mode featuring the **10-Second Rest vs. Avoidance Check**, **10-Minute Floor Timer** with presets, **7-Day Plan Lock** cooldown logger, and automatic **Never Miss Twice** detection.
3. **6-Month Roadmap (Jan – Jul 2027)** — Expandable phases for Foundation & Micro-Visibility, Certification & Scale, and Market Readiness with interactive `+1` counters (40+ No-AI problems, weekly visibility reps, mock OAs, interviews).
4. **Weekly Check-In (Sunday 8 PM)** — 5-line scorecard steppers, toggles, headspace slider, 1-sentence reflection, visual consistency trend bars, and **1-tap Copy Weekly Summary**.
5. **Settings & Guardrails** — Core operating rules, Dark / Light / System Liquid Glass themes, and versioned `localStorage` persistence with **JSON Export / Import** and Reset.

---

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173` on your computer (or your LAN URL printed by Vite on your iPhone over the same Wi-Fi to preview).

Build & preview the production bundle (including service worker):

```bash
npm run build
npm run preview
```

---

## Deploy Free to GitHub Pages

This project is pre-configured with `base: './'`, hash-based tab state (zero server-side routing), `vite-plugin-pwa`, and a GitHub Actions workflow at `.github/workflows/deploy.yml`.

### Step 1: Create a GitHub repo & push
```bash
git init
git add .
git commit -m "Initial commit: Cadence PWA"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

### Step 2: Enable GitHub Pages
1. Open your repository on GitHub → **Settings** → **Pages**.
2. Under **Build and deployment** → **Source**, select **GitHub Actions**.
3. Wait ~1 minute for the **Deploy to GitHub Pages** workflow to finish.
4. Your app will be live at `https://<your-username>.github.io/<your-repo>/`.

*(Optional manual deploy via `gh-pages`)*:
```bash
npm install -D gh-pages
npx vite build && npx gh-pages -d dist
```

---

## Install on iPhone (Safari)

1. Open your deployed `https://<your-username>.github.io/<your-repo>/` URL in **Safari** on iPhone.
2. Tap the **Share** button (square with upward arrow).
3. Scroll down and tap **Add to Home Screen**.
4. Confirm the name **Cadence** and tap **Add**.
5. Launch Cadence from your Home Screen — it opens full-screen (`standalone`) with offline caching and iPhone safe-area spacing.

> **Tip:** iOS may occasionally evict browser storage for unused web apps. Tap **More → Export JSON** once a week to keep a safe backup of your 6-month history.
