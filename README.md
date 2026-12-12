# Stroll (Happy Path)

<img src="happy-path/hp_assets/iPhone%2017%20-%201.png" alt="Stroll's walking characters" width="220">

**A research-led walking app for downtown San José.** Stroll helps people find a route that fits the walk they want, whether that's the shortest, the liveliest or the most scenic, and helps neighbors walk together.

**Live prototype:** [happy-path-smoky.vercel.app](https://happy-path-smoky.vercel.app)

---

## The question

Downtown San José has plenty to walk to. What it doesn't have is a way to tell how a walk will *feel*. Map apps optimize for speed, and neighborhood apps like Citizen and Nextdoor center on reporting incidents. I wanted to design something in between: a tool that makes walking feel safer and more social without making the city feel scarier.

## My role

Solo designer and builder: research, information architecture, visual design system and front-end prototype.

## What it does

- **Three kinds of route:** shortest, lively and scenic, so the walk matches your mood rather than only the clock
- **Plan a walk:** pick a start point, destination and time, then choose public or private
- **Events and neighbors:** discover what's happening nearby and who else is walking
- **Five-tab structure:** Home, Map, Plan, Events, Neighbors

## Process

- Studied community and safety apps (Citizen, Nextdoor and others) to understand how they build, and break, a sense of safety
- Designed mobile-first for a 430 × 932 viewport, with a rule that every screen keeps the nav bar in view without scrolling
- Built a small design system: an 8-point spacing scale, a six-step type scale in Plus Jakarta Sans, and a single pink accent for actions and active states
- Iterated in code over 235 commits, which you can follow in the history. Many are small passes on hierarchy, spacing and color consistency

## Built with

React 18 · Vite · Leaflet · Google Maps JavaScript API · Vercel

## Run it locally

```bash
cd happy-path
npm install
npm run dev
```

The Google map needs `VITE_GOOGLE_MAPS_API_KEY` in a `.env` file inside `happy-path/` (not committed). The Leaflet map works without a key.

---

Designed and built by [Basmah Masood](https://basmahmasood.com).
