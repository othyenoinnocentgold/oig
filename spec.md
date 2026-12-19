# Project Specification

## 1. Product overview

Create a responsive portfolio and content site for OTHYENO INNOCENT GOLD. Visitors can learn about services, browse projects and updates, and submit a private contact message. An authenticated administrator can manage projects and updates and review the inbox.

The visual direction is inspired by the supplied `7.jpg`: warm cream surfaces, orange accents, charcoal text, rounded cards, and clean editorial spacing. Use the reference for design direction only; do not reproduce its branding, wording, portrait, or full mockup.

## 2. Pages and user workflows

- **Home (`index.html`):** introduction, services overview, featured published projects, recent updates, and contact calls to action.
- **Projects (`projects.html`):** cards for published projects, linking to `project.html?slug=...`.
- **Project detail (`project.html`):** full project content, optional Cloudinary image and safe external project link.
- **Updates (`updates.html`):** newest published updates first, linking to `update.html?slug=...`.
- **Update detail (`update.html`):** readable update content, optional Cloudinary cover image, and date.
- **Contact (`contact.html`):** validated name, email, optional phone, subject, and message fields; announce pending, success, and error states accessibly.
- **Admin (`admin/`):** Firebase Auth sign-in and protected pages for project management, update management, and read-only contact messages.

Administrators can create, edit, publish, unpublish, and delete projects and updates. They can upload or replace images. Because uploads use an unsigned Cloudinary preset, deleting/replacing content does not remove Cloudinary assets; the admin interface must warn when manual cleanup may be needed.

## 3. Technology and deployment

- Semantic HTML, CSS, vanilla JavaScript ES modules, and Vite.
- Firebase Realtime Database stores text content, Cloudinary URLs, and Cloudinary public IDs.
- Firebase Authentication uses email/password sign-in.
- Only the verified Firebase Auth email `othyenoinnocentgold@gmail.com` is an administrator for the site and database. The allowlist is enforced in the admin UI and Realtime Database rules.
- Firebase Realtime Database rules protect private records and contact messages.
- Cloudinary uploads use the public unsigned preset configured in `assets/js/configuration.js`; this requires no Cloudinary API key or secret.
- Public Firebase Web App settings and Cloudinary cloud/preset values are stored in `assets/js/configuration.js`; these are client settings, not secrets. Never place service-account credentials in the frontend.
- GitHub Pages serves the static Vite build from `dist/` through `.github/workflows/deploy.yml`. Firebase Realtime Database and Authentication are separate hosted services. Firebase Hosting may be used as an alternative frontend host.

Do not add a frontend framework without an approved requirement.

## 4. Realtime Database structure

Use Firebase push keys or generated UUIDs as record IDs. Timestamps are Unix milliseconds.

### Private administrator records

`/projects/{id}`:

- `id`, `title`, `slug`, `summary`, `description`
- `imageUrl`, `imagePublicId` (optional Cloudinary values)
- `projectUrl`, `category` (optional)
- `published`, `createdAt`, `updatedAt`

`/updates/{id}`:

- `id`, `title`, `slug`, `summary`, `content`
- `imageUrl`, `imagePublicId` (optional Cloudinary values)
- `published`, `publishedAt` (null when unpublished), `createdAt`, `updatedAt`

### Public published projections

`/public/projects/{id}` and `/public/updates/{id}` contain only the fields needed by public pages and only exist while the corresponding record is published. Public paths are readable by visitors but writable only by administrators. The admin interface must update the private record and its public projection atomically.

Separate public projections are required because Realtime Database read rules grant access at paths; they do not filter unpublished children from collection reads.

### Contact messages

`/contactMessages/{pushId}` stores `name`, `email`, optional `phone`, `subject`, `message`, and server-generated `createdAt`. Visitors may create a valid new message only. Only administrators may read messages; visitors cannot read, modify, or delete them.

## 5. Authorization and media security

- Protect private project/update data, public projection writes, and contact-message reads by requiring the exact allowlisted email and `email_verified === true`.
- Do not treat any other signed-in user as an administrator.
- Keep database reads/writes denied by default in `database.rules.json`.
- Validate required fields and reasonable lengths in both the UI and Realtime Database rules.
- Upload using the Cloudinary unsigned preset `portfoli` on cloud `jbtupqfe`.
- Configure the preset with the strictest available file type, size, and folder restrictions. Unsigned preset values are public, and anyone can upload outside the admin UI; client-side validation is not a security boundary.
- Store Cloudinary `secure_url` and `public_id` with each record. Use only HTTPS Cloudinary delivery URLs in public content.
- Image deletion/replacement only updates Firebase records. Unused Cloudinary assets must be removed manually from the Cloudinary Media Library.
- The public contact form has no CAPTCHA/rate limiting in this initial version; consider App Check and abuse controls before launch.

## 6. Visual quality and accessibility

- Cream/off-white backgrounds, orange primary accents, charcoal text, rounded cards and restrained shadows.
- Responsive layouts and usable navigation, forms, and admin controls on phones and desktops.
- Semantic headings and landmarks, keyboard operability, visible focus, sufficient contrast, descriptive image alt text, and announced status/error feedback.
- Respect reduced-motion preferences. Do not make interaction or information depend on hover or animation.
- Use `textContent` for user-managed content; do not render database content as untrusted HTML.
- Use safe external URLs with `noopener noreferrer` when opening a new tab.

## 7. Acceptance criteria

- Public pages show only data from `/public/projects` and `/public/updates`; drafts remain private.
- Contact form writes a message to Realtime Database only after valid input and reports backend failure honestly.
- Only the verified `othyenoinnocentgold@gmail.com` account can sign in to the admin panel or access admin data.
- Admin CRUD keeps private and published records consistent through atomic multi-location updates.
- Images upload through the unsigned Cloudinary preset. The UI clearly warns that preset access is public and that asset cleanup is manual.
- Firebase rules prevent public access to private records and messages and prevent public writes to content projections.
- All static routes build and load, and responsive layouts, assets, forms, and status messages are verified.

## 8. Out of scope for the initial release

- Public accounts, comments, reactions, or visitor editing.
- Rich text editor; updates use plain text.
- Multiple admin roles or teams.
- Email notifications and analytics.
- CAPTCHA/rate-limiting integration unless abuse requires it.
