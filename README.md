# Saumya’s portfolio

Run locally with Node.js 18 or later.

```powershell
node server.mjs
```

Open the URL printed in the terminal. Press Ctrl+C to stop the server.

## Content

Edit `data.json` to update the profile and sections. Add a project using an existing project object as a template. Refresh the page to see changes.

Project screenshots can be placed in `assets` and linked with `cover.image`. The pixel illustration has separate light and dark PNG files in `assets`.

## Design

Edit the CSS variables near the end of `style.css` to change the sage and olive palette. The same file contains responsive layouts, terminal styling and hover effects.

`effects.js` controls the artwork reveal and cursor trail. `app.js` controls the name reveal, mobile menu, terminal and section entrances.

Open the terminal with Ctrl+Q where supported, or use the navigation button. On mobile, the console is available in the menu. Reduced-motion preferences are respected.

The site can be hosted on a static web host. Serve the files over HTTP so the browser can load the JSON.
