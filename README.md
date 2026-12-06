# A3PLAYERS | The Art of Filmmaking

A3PLAYERS is Atul Verma’s Indian filmmaking and travelling workshop. This site presents the 2027 workshop, its three-city itinerary, a 15-day curriculum, a filmmaking gallery and the short-film competition. It also collects registrations of interest and enquiries. It does not take payments or reserve seats.

## Run locally

Use Node.js 24, npm and a current Netlify CLI. Install packages with `npm ci`, link the repository to the Netlify project with `netlify link` if needed, then run `netlify dev --port 8889`. Open `http://localhost:8889`. For a frontend-only session, use `npm run dev`; the public pages show their bundled defaults, but submissions and owner features require Netlify. Test Identity on the deployed site rather than on localhost.

## Publish and connect a domain

1. Use the linked repository’s production deploy in Netlify. The build runs `npm run build`, publishes `dist`, bundles the Netlify Server and applies the checked-in database migrations. A static-only upload of `dist` does not deploy the forms or dashboard API.
2. In the Netlify dashboard, open **Domain management → Add a domain → Add a domain you already own** and complete domain verification.
3. If you keep your existing DNS provider, use the records shown under **Pending DNS verification**. If you switch to Netlify DNS, follow the nameserver setup and preserve existing records for other services such as email. Set your preferred primary domain and verify HTTPS before sharing it.
4. After deploying, submit a test enquiry, check that a non-owner receives no private data, and verify that an authorized owner can see the enquiry and export it. Use test data rather than real student details in Deploy Previews.

## Set up the owner account

In Netlify’s **Identity** settings, switch registration to **Invite only**, then invite the owner under **Users**. After the owner accepts the invite, assign the `admin` role to that account in its user details. The owner signs in at `/admin`; applicants do not need an account. The owner can review submissions, update their status, download CSV exports and edit workshop details, curriculum and contact information. Keep exports private.

Gallery thumbnails marked **Illustrative** are replaceable placeholders, not records of previous workshops. In **Gallery photos**, upload real JPEG, PNG or WebP photos with a title, category and accessible description, then remove the placeholders. Hero and workshop artwork can be replaced in `public/img`. Add the real email and social URLs under **Contact and social details** when available.

## Technology

React and Vite prerender semantic HTML for the public routes. Netlify Server handles validation and data access; Netlify Database and Drizzle store submissions and editable content. Netlify Identity protects the owner API, Netlify Blobs stores owner-uploaded photos, and Netlify Image CDN serves optimized bundled artwork. The live site refreshes editable content from the public API after loading; the HTML itself contains the bundled defaults.
