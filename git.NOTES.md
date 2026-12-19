# dashboard

A personal dashboard web page in plain HTML, CSS and JavaScript (no frameworks, no server).
Live at https://billneighbors.github.io/dashboard/ (public repo, GitHub Pages from `main`).
Each visitor's data stays in their own browser (localStorage), so everyone gets their own dashboard.

## Files
- `index.html` – page structure (one card per feature) and the Content Security Policy
- `style.css` – the look: theme colors and spacing at the top, 12-column board at the end
- `script.js` – the behavior: clock, weather, to-do, projects, quick links, moving and resizing cards

## Features
- Clock; weather (Open-Meteo) with place name (BigDataCloud), 5-day forecast, sunrise/sunset
- To-do list; projects with status, link, description and their own task list; quick links
- Board: drag cards anywhere, resize from the corner, other cards slide down; layout is saved
- Orange and gray-green theme, themed scrollbars and dropdowns
- Mobile: under 900px wide the cards stack in one column (no dragging); phones get a list-style forecast and 44px touch controls

## Things to know
- BigDataCloud's free terms allow only the device's own current location: never send it test coordinates.
- BigDataCloud's free API lives at `api-bdc.io` (the old `api.bigdatacloud.net` address redirects, which the Content Security Policy blocks).
- `rowHeight`, `gap` and `boardPadding` in script.js must match style.css.
- On GitHub Free, Pages only works if the repo is public.
- A new outside service must be added to `connect-src` in the Content Security Policy.
- Touch sizes use `@media (pointer: coarse)`, so they never show in desktop tests: preview with F12 → Ctrl+Shift+M.
- On a PC, location comes from Wi-Fi, so it can be a few hundred meters off (it may show the next town over).
- The starting layout (`defaultLayout` in script.js) only shows in a browser with no saved layout. To see it again: F12 → Console → `localStorage.removeItem('cardLayout')`, then F5.
- GitHub Pages lets browsers keep files for about 10 minutes, so after a push use Ctrl+Shift+R (hard refresh).

## Sessions
### 2026-12-19
- Set up the folder, git, the notes file and a GitHub repo.
- Built the clock, weather + place name, to-do list, projects (with details), quick links.
- Built the 12-column board with drag-anywhere and live resizing; did a full design pass.
- Made the repo public, turned on GitHub Pages, added a Content Security Policy.
- Made it mobile-friendly (CSS only); touch sizing not yet tried on a real phone.
- New starting layout: clock and weather on top, quick links, to-do and projects side by side below.
- Clock is centered in its card and shrinks to fit narrow cards.
- Fixed the missing place name (BigDataCloud moved to api-bdc.io).
- Set up Claude in Chrome, so Claude can test the live site in the browser.

## Next time
1. Try the dashboard on a real phone (touch sizes have only been previewed on the PC).
2. Install the dashboard as an app (manifest + icon) and pin it to the taskbar.
3. Optional: "Reset layout" button; export/import backup of saved data.
4. Then: work out our documentation approach.
