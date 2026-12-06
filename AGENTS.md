# A3PLAYERS project guide

- `src/content.js` contains editorial defaults, navigation paths, and display helpers; `src/pages.jsx` contains public pages; `src/ui.jsx` contains shared components. Use the warm-paper and muted-gold design tokens in `src/style.css` and keep navigation, forms and dialogs accessible.
- `src/main.jsx` hydrates the React application. `src/prerender.jsx` writes the HTML for each route from Vite’s built shell. When adding a public page, update the shared route list and the component map; do not add a catch-all Netlify redirect that would eat `/api/*`.
- `netlify/server/index.mjs` is the request backend. Route handlers independently validate incoming data and protect all `/api/admin/*` endpoints with a trusted Identity `admin` role. Never include submissions in `/api/content`, prerendered pages, logs or public exports.
- `db/schema.ts` is the Drizzle source of truth. Generate named migrations with `npx drizzle-kit generate --name <name>` after schema changes; Netlify applies them during deploy. Store structured content and records in the database, and photo bytes in Netlify Blobs.
- Public workshop copy must distinguish registration from payment or seat confirmation. Keep final package and competition qualifiers visible, and do not present placeholder imagery or unverified project credits as factual evidence.
