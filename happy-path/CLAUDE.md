# Happy Path — Community Walks App

## Project Overview
Happy Path is a mobile-first React + Vite application that helps community members discover, plan, and share safe neighborhood walks together. The app emphasizes safety, social connection, and urban exploration.

**Live site:** https://happy-path-{deployment}.vercel.app  
**Tech stack:** React 18, Vite, MapLibre GL + free OpenFreeMap tiles, Photon search, FOSSGIS OSRM foot routing (no keys, no paid maps), CSS-in-JS  
**Mobile-first design:** 430×932px viewport (iPhone 14 Pro). All screens must fit without scrolling to navigation bar.

---

## Key Design Decisions

> **Dec 21 2026: moving to Apple's iOS design system (Liquid Glass) with Stroll pink as the tint.**
> Tokens in `src/styles/designTokens.js` are the source of truth and override older notes below:
> SF system font (Plus Jakarta Sans removed), `#F2F2F7` grouped background with white cards, iOS label grays,
> iOS type ramp (`largeTitle`…`caption2`), capsule controls, and the glass tab bar (`.glass` in `global.css`).
> Glass only on floating controls, never on content. Shared pieces live in `src/ui/kit.jsx` (Group/Row inset lists,
> Button, SegmentedControl, Chip, Facepile, HeartButton, usePersisted) and `src/ui/ModalSheet.jsx`; `.chip-row` in global.css.
>
> **Dec 21 2026, round 2: three tabs, Explore · Community · You.** Home and Map merged into Explore (the map is home;
> its sheet holds the greeting, mascot, Upcoming, Nearby, Popular). Events and Neighbors merged into Community
> (one date-sorted feed, List/Map). Plan is no longer a tab: it's a swipe-up sheet (`src/plan/PlanSheet.jsx`)
> opened from Explore's Plan button, route preview, Community (Plan/Join), and Edit. Plans, saved walks and hearts
> persist in localStorage (`hp_plans`, `hp_saved_routes`, `hp_saved_items`).

> **Dec 22 2026, round 3.** Stops along a walk: a "coming up" banner within 120 m, then `map/StopMoment.jsx`
> (confetti, +tokens, 5 s countdown, Keep going / Stay a bit; the demo walk pauses via `useWalk({ paused })`).
> Tokens are a ledger (`hp_ledger`), finished walks a log (`hp_walk_log`), reward codes `hp_redeemed`, settings
> `hp_settings` (default who-can-join, trusted contact for the SOS "Text … my route" sms: link). You shows real stats,
> a this-week chart, badges (`data/rewards.js`), token wallet + rewards, history with route sketches, and settings.
> The onboarding character (`data/avatars.js`, white box stripped, stored by id) peeks over Explore; Edit profile changes it.
> Community events get one of her photos by type (`eventPhoto` in `data/events.js`) and a "Public event · source" /
> "Neighbor walk · @host" badge. `usePersisted` syncs across tabs so a second open tab never writes stale data back.

> **Dec 22 2026, UX audit round (7 → 9).** Dark mode follows the phone: colors are CSS variables in `styles/global.css`
> (`--bg`, `--card`, `--label`, `--label-2/3`, `--sep`, `--fill`, `--tint-text`, `--green-text`, `--warn-text`), so use
> `var(--…)` in inline styles, never `#fff`/`#000` for surfaces or text (MapLibre paint can't read CSS vars; keep hex there).
> Onboarding is 3 steps (intro photos, character + name, transition); location is asked from the map, no notifications ask.
> Explore's "Happening soon" comes from real event dates (`eventDate` in `data/events.js`). Upcoming drops plans 30 min after
> their time. Plan sheet blocks same-spot and past-time plans. `Toast` in `ui/kit.jsx` gives Undo for deletes and unsaves.
> Community photos carry no overlays; source + price sit under the photo. Route cards show a safety line (`safety` in `ROUTE_STYLES`).
> Tap targets are ≥44px (`.hp-hit` adds an invisible tap area to small pills).

> **Dec 23 2026, the Stroll crew.** Every character has legs, like Basmah's originals (`hp_assets/profiles/profilepic-1..4.svg`,
> `hp_assets/gif.gif`). One drawing for all: `src/crew/shapes.js` (9 ids: her body shapes and colours, legs a deeper shade),
> `src/crew/buddySvg.js` (SVG string, for map markers too; `buddyDataUrl(id)` for `<img>`), `src/crew/Buddy.jsx`
> (`<Buddy id pose size facing />`). Poses are CSS in `global.css` (`.hp-buddy[data-pose=idle|walk|wave|cheer|peek]`), all blink;
> wave pops out a small arm. Where they show: splash (logo crew `LOGO_CREW` walks in, front one waves), onboarding picker,
> standing on the Explore sheet (waves, tap to wave again), your character walking on the map during a walk (replaces the dot),
> neighbors walking on routes, cheering at a stop, waving on arrival, facepiles and Community pins (full body), You and Edit profile.
> Keep marker HTML stable (memoize) or the walk animation restarts on every position update.
> Neighbor walks can have a start (`from` in `data/walks.js`, e.g. Diridon Station → SJSU). Joining one puts your character
> in its facepile (+1 going), and walking it from the plan passes `group` to Explore: the group (`GROUP` in SafeMapView)
> huddles with you at the start, walks a few meters beside you, and waves at the end.

### Viewport & Layout
- **Fixed size:** 430×932px (CSS-constrained via `index.html`)
- **Navigation bar:** Always visible at bottom (78px height with labels)
- **Content area:** 810px scrollable above nav
- **No iPhone frame:** App renders as clean white screen without phone mockup bezel
- **Responsive:** Mobile devices (≤480px) use 100vw/100vh; desktop shows fixed 430px centered

### Color System
- **Primary pink:** `rgb(255, 77, 158)` — used for active states, CTAs, accents
- **Background gradient (home page only):** `linear-gradient(180deg, rgba(255, 223, 241, 0.5) 0%, rgba(255, 184, 224, 0.5) 100%)` — 50% opacity for subtlety
- **Section headers:** `#A18896` — desaturated pink/mauve for neutral tone on pink backgrounds
- **Card backgrounds:** Off-white `rgba(255, 255, 255, 0.85)` for secondary info; pure white for primary actions
- **Text on light backgrounds:** Dark gray `#1A1A1A`; inactive states use 60% opacity
- **Border color:** `#EDD7F0` — light pink border

### Typography
Design tokens in `src/styles/designTokens.js`:
- **Display:** 32px, bold (unused currently)
- **Heading:** 20px, bold (page titles)
- **Subheading:** 16px, semibold (section titles)
- **Body:** 14px, regular (card descriptions)
- **Label:** 12px, regular (metadata, section headers)
- **Caption:** 11px, regular (timestamps, helper text)

Font: SF system stack (`fonts.system` in tokens). Buttons and inputs inherit it via global.css.

### Navigation Bar
- **Height:** 78px (56px content + 22px padding/gaps)
- **Icon size:** 24px (no resizing based on active state)
- **Labels:** 10px, active state uses 500 weight + pink color, inactive uses regular weight + 60% opacity gray
- **Active indicator:** Subtle light pink pill background `rgba(255, 77, 158, 0.12)` at 44×44px with 12px border-radius
- **Transition:** 0.2s ease on all properties
- **Tabs:** Explore, Community, You (3 items; SF-style SVG icons from `map/icons.jsx`, outline when inactive, filled when active)
- Hidden while walking (`body.hp-walking`)

### Icons
- **UI icons:** SF Symbols–style inline SVGs in `src/map/icons.jsx` (`<Icon name="…" />`, or `iconSvg()` for map markers). Add new ones there.
- **Older image icons:** `hp_assets/icons/` (still used by onboarding)
- **Color filtering:** CSS filter applied for dynamic pink coloring when needed
- **No resizing:** Keep all icon sizes consistent; adjust padding/layout, not icon dimensions

### Spacing
8pt system (baseline 8px):
- **xs:** 4px
- **sm:** 8px
- **md:** 12px
- **lg:** 16px
- **xl:** 24px
- **xxl:** 32px

Applied via `spacing` object imported from design tokens.

---

## Important Constraints & Gotchas

### Viewport Fit
The app MUST fit within 430×932px without forcing the user to scroll to see the navigation bar. If content overflows:
1. Check `app-content` height in `index.html` (currently 810px)
2. Reduce page-level padding/margins
3. Compress card spacing, not icon/button sizes
4. Never increase nav bar height

**Fix pattern:** If you add spacing/padding to pages, reduce `.app-content` height proportionally:
```css
/* In index.html */
.app-content {
  height: 810px; /* 932 - 78 nav - buffer = 810 */
}
```

### Frame Removal
Do NOT add phone mockup frames, borders, or shadows to `.phone-frame` or `.phone-screen`. All frame styling has been stripped (`border-radius: 0`, `box-shadow: none`, etc.). The preview tool may render a frame visually, but it's not from the CSS.

### Tab Icons
Tab icons are inline SVGs in `src/map/icons.jsx` (`tabMap`/`tabMapFill`, `tabPeople`/`tabPeopleFill`, `tabPerson`/`tabPersonFill`). The old `assets/*.svg` + `-Active` image pairs are no longer used by the tab bar.

### Gradient Buttons
All buttons use **solid pink** `rgb(255, 77, 158)`, never gradients. Past commits included gradient versions (`linear-gradient(135deg, #FF7EC8...)`); these have been removed from:
- SafeMapView.jsx (progress bar, buttons)

If you see gradients, replace with solid pink.

### Explore Home Sheet
`src/map/HomeSheet.jsx` replaces the old Home page and its carousel: greeting + Where to? + Plan, Upcoming (next plan),
Nearby right now and Popular routes as photo rows with real walk times (lists in `src/data/walks.js`), then Recent.
The mascot peeks over the sheet's top edge (rendered in SafeMapView, hidden at the tall height).

### Typography Consistency
Community event cards and walk cards **must use matching typography hierarchy**:
- Card titles: 14-16px, semibold
- Descriptions: 13px, regular
- Metadata: 11-12px, muted gray
- Keep spacing/alignment consistent between pages

### Emoji Removal
All emojis have been replaced with SVG icons throughout:
- Location: `destinationIcon` (filled pin)
- Starting point: `whereIcon` (outline pin)
- Time: `iconTime` (clock)
- Private: `iconPrivate` (lock)
- Public: `iconPublic` (globe)
- Heart/save: `iconHeart`, `iconFilledHeart`

If you see new emoji in code, replace immediately with the appropriate SVG.

### Community Cards
White 22px-radius cards on the grouped background, no borders. Pink (#D6247A) "when" line on top, 17 semibold title,
15 secondary "where" line, facepile + count, actions on the right (Plan / Walk there for events, Join or Going for walks).

---

## Build & Deploy

### Local Development
```bash
cd happy-path
npm run dev
```
Opens on `http://localhost:5173` by default.

### Production Build
```bash
npm run build
# Output: dist/ folder
```

### Vercel Deployment
```bash
git add .
git commit -m "message"
git push origin main
```
Auto-deploys to Vercel on main branch push. Check dashboard for build logs.

---

## File Structure

### Critical Files
- `src/App.jsx` — Tab state, plans/saved state, Plan sheet wiring, the 3-item tab bar (~140 lines)
- `src/SafeMapView.jsx` — Explore: live map + sheet (home → search → preview → walking → arrived)
- `src/map/` — MapCanvas, Sheet, HomeSheet, RouteMiniMap, places (search), routing, geo, icons, useWalk
- `src/plan/PlanSheet.jsx` — Plan a walk sheet (From/To search, time wheel, Just me / Neighbors)
- `src/screens/CommunityScreen.jsx`, `src/screens/YouScreen.jsx`
- `src/data/events.js`, `src/data/walks.js` — static content (events, neighbor walks, home lists)
- `src/ui/kit.jsx`, `src/ui/ModalSheet.jsx` — shared iOS pieces
- `index.html` — Viewport sizing, CSS constraints (430×932px, app-content height)
- `src/styles/designTokens.js` — Centralized color, spacing, typography tokens
- `src/styles/global.css` — Global resets, focus rings, transitions

### Component Files
- `src/ScrollableTimePicker.jsx` — Date/time picker with snap scrolling
- `src/components/Button.jsx`, `src/components/FilterPill.jsx` — older pieces, not used by the current screens (use `src/ui/kit.jsx`)

### Assets
- `hp_assets/icons/` — SVG icons (where.svg, destination.svg, etc.)
- `hp_assets/profiles/` — User profile pictures
- `assets/` — old tab icon images (no longer used by the tab bar)

---

## Common Tasks

### Add a New Navigation Tab
1. Add the icon pair (`name` + `nameFill`) to `src/map/icons.jsx`
2. Add `{ id, label, icon }` to `TABS` in `App.jsx` and render the screen for that id
3. Put the screen in `src/screens/`; leave ~120px bottom padding so the floating tab bar never covers content
4. Keep it to 5 tabs at most (3 today)

### Update Card Styling
Cards use consistent structure:
```jsx
<div style={{
  background: 'rgba(255, 255, 255, 0.85)', // secondary info
  // OR: 'white' for primary actions
  borderRadius: 12,
  padding: `${spacing.sm}px ${spacing.lg}px`,
  border: `1px solid ${colors.border}`,
  display: 'flex',
  gap: spacing.md,
  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
}}>
```
Use design tokens for all spacing/colors. Never hardcode hex values.

### Add Icons
1. Place SVG in `hp_assets/icons/`
2. Import: `import iconName from '../hp_assets/icons/name.svg'`
3. Use with `AppIcon` component or `<img>` with CSS filter
4. Apply color filter for pink: `filter: 'brightness(0) saturate(100%) invert(35%) sepia(59%) saturate(1149%) hue-rotate(306deg) brightness(103%) contrast(101%)'`

### Fix Scrolling Issues
If content overflows and nav becomes hidden:
1. Check `App.jsx` page padding/gaps (reduce if needed)
2. Check `index.html` `.app-content` height (must be ≤810px)
3. Use `overflow-y: auto` only on scrollable containers, not page wrappers
4. Never use `position: fixed` for nav bar — use `position: absolute` at bottom of `.phone-screen`

---

## Performance & Accessibility

### Transitions
All interactive elements use `transition: 'all 0.2s'` or `0.2s ease`. Keep consistent across:
- Hover states
- Active states
- Tab switches
- Icon color changes

### Focus States
Global focus ring: `2px solid rgb(255, 77, 158)` with 4px offset (defined in `global.css`).

### Mobile Safety
- Minimum touch target: 44×44px (nav buttons, large buttons)
- Text on colored backgrounds must have sufficient contrast (WCAG AA)
- Never rely on hover states (mobile users won't see them)

---

## When in Doubt

1. **Colors:** Use design tokens from `designTokens.js`, never hardcode hex
2. **Spacing:** Use `spacing` object (xs–xxl), not arbitrary pixels
3. **Typography:** Use tokens (heading, subheading, body, label, caption)
4. **Icons:** Use SVG + import, never emoji or image emojis
5. **Buttons:** Solid pink `rgb(255, 77, 158)`, never gradients
6. **Navigation:** Keep nav bar visible at all times; reduce page padding before reducing nav visibility
7. **Viewport:** All pages fit 430×932px; test by measuring scroll position

---

## Deploy Checklist
Before pushing to main:
- [ ] App fits within 430×932px (no scroll to nav)
- [ ] All screens tested (Explore, Community, You, Plan sheet, a demo walk to arrival)
- [ ] No console errors
- [ ] Navigation bar always visible
- [ ] Icons are SVG, not emoji
- [ ] Colors use design tokens
- [ ] Active tab icon displays correctly
- [ ] No hardcoded hex values or magic numbers
