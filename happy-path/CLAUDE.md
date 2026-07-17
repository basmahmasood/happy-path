# Happy Path — Community Walks App

## Project Overview
Happy Path is a mobile-first React + Vite application that helps community members discover, plan, and share safe neighborhood walks together. The app emphasizes safety, social connection, and urban exploration.

**Live site:** https://happy-path-{deployment}.vercel.app  
**Tech stack:** React 18, Vite, Leaflet (maps), CSS-in-JS  
**Mobile-first design:** 430×932px viewport (iPhone 14 Pro). All screens must fit without scrolling to navigation bar.

---

## Key Design Decisions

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

Font: Plus Jakarta Sans (from Google Fonts) with fallback to system fonts.

### Navigation Bar
- **Height:** 78px (56px content + 22px padding/gaps)
- **Icon size:** 24px (no resizing based on active state)
- **Labels:** 10px, active state uses 500 weight + pink color, inactive uses regular weight + 60% opacity gray
- **Active indicator:** Subtle light pink pill background `rgba(255, 77, 158, 0.12)` at 44×44px with 12px border-radius
- **Transition:** 0.2s ease on all properties
- **Tabs:** Home, Map, Plan, Events, Neighbors

### Icons
- **Inactive tab icons:** Imported from `./assets/` (e.g., `home.svg`, `map.svg`)
- **Active tab icons:** Imported from `./assets/` with `-Active` suffix (e.g., `Home-Active.svg`, `map-Active.svg`)
- **SVG icons within app:** Imported from `hp_assets/icons/` (where.svg, destination.svg, filledHeart.svg, etc.)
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

### Active Icon State
Active tab icons are **separate image files** (e.g., `Home-Active.svg`), not colored versions of the inactive icon. Both versions are imported; the app switches between them based on `activeTab` state. Never try to color the inactive icon to look active — use the `activeIcon` instead.

### Gradient Buttons
All buttons use **solid pink** `rgb(255, 77, 158)`, never gradients. Past commits included gradient versions (`linear-gradient(135deg, #FF7EC8...)`); these have been removed from:
- SafeMapView.jsx (progress bar, buttons)
- LeafletMapView.jsx (buttons)
- RouteSelector.jsx (buttons)
- PrivatePublicToggle.jsx (toggle states)

If you see gradients, replace with solid pink.

### Horizontal Scroll Carousel
Home page combines "Popular routes right now" and "Nearby right now" in a horizontal scroll carousel:
- Each section is full-width (396px), snap-aligned
- User scrolls horizontally; each section snaps to center
- Heading shows arrows: `← Popular routes right now →` to indicate scrollability
- No separate "scroll hint" text below
- Scroll within the carousel area only; no page-level horizontal scroll

### Typography Consistency
Events page and Neighbors page **must use matching typography hierarchy**:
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

### Walk Card Styling
Neighbor walk cards:
- **Borders:** 1px solid `#EDD7F0` (light pink), no thick accents
- **Tags:** Use color system (Morning=purple, Evening=blue, Weekend=yellow, others=darker pink `#D946A6`)
- **Typography:** Title 16px bold, description 13px regular, metadata 11px muted
- **No top accent line:** Removed for cleaner aesthetic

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
- `src/App.jsx` — Main app with all 5 tabs (TodayView, MapView, etc.) and navigation
- `index.html` — Viewport sizing, CSS constraints (430×932px, app-content height)
- `src/styles/designTokens.js` — Centralized color, spacing, typography tokens
- `src/styles/global.css` — Global resets, focus rings, transitions

### Component Files
- `src/ScrollableTimePicker.jsx` — Date/time picker with snap scrolling
- `src/RouteSelector.jsx` — Start/end location dropdowns
- `src/SafeMapView.jsx` — Map view with route planning
- `src/LeafletMapView.jsx` — Leaflet map rendering
- `src/PrivatePublicToggle.jsx` — Privacy toggle (pink states)
- `src/components/Button.jsx` — Reusable button component
- `src/components/FilterPill.jsx` — Active/inactive filter pills

### Assets
- `hp_assets/icons/` — SVG icons (where.svg, destination.svg, etc.)
- `hp_assets/profiles/` — User profile pictures
- `hp_assets/maps/` — Map screenshots for routes
- `assets/` — Tab icons (home.svg, map.svg, etc.) + active versions (Home-Active.svg, etc.)

---

## Common Tasks

### Add a New Navigation Tab
1. Import icon pair in `App.jsx` (regular + `-Active` version)
2. Add to `tabs` array with `id`, `label`, `icon`, `activeIcon`, `view`
3. Create view component (e.g., `function MyView({ ... })`)
4. Ensure view fits within 810px scrollable height
5. Test that nav bar stays visible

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
- [ ] All pages tested (Home, Map, Plan, Events, Neighbors)
- [ ] No console errors
- [ ] Navigation bar always visible
- [ ] Icons are SVG, not emoji
- [ ] Colors use design tokens
- [ ] Active tab icon displays correctly
- [ ] No hardcoded hex values or magic numbers
