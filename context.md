# Project Context

Implementation handoff for the portfolio. Follow `spec.md` for detailed behavior and acceptance criteria.

## Agreed stack

- **Frontend:** semantic HTML, CSS, vanilla JavaScript ES modules.
- **Build:** Vite; static build output is `dist/`.
- **Data and auth:** Firebase Realtime Database and Firebase Authentication.
- **Image hosting:** Cloudinary. Store `secure_url` and `public_id` in each Firebase content record.
- **Image uploads:** Cloudinary unsigned preset `portfoli` on cloud `jbtupqfe`; preset settings are public and unused assets require manual cleanup.
- **Admin role:** only the verified Firebase Auth email `othyenoinnocentgold@gmail.com`, checked by the client and database rules.
- **Frontend hosting:** GitHub Pages via `.github/workflows/deploy.yml`; Firebase Hosting remains an optional alternative.
- **Firebase client config:** Public web settings live in `assets/js/configuration.js`. Never put Admin SDK credentials or Cloudinary secrets there.
- **Rules/backend:** Firebase Realtime Database rules; these remain hosted by Firebase even when the frontend is on GitHub Pages.

No Supabase is used. Do not add a frontend framework without approval.

## Folder structure

```text
innocentg-main/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── index.html
├── projects.html
├── project.html
├── updates.html
├── update.html
├── contact.html
├── admin/
│   ├── index.html
│   ├── projects.html
│   ├── updates.html
│   └── messages.html
├── assets/
│   ├── css/
│   │   ├── main.css
│   │   └── admin.css
│   ├── js/
│   │   ├── configuration.js
│   │   ├── firebase.js
│   │   ├── site.js
│   │   ├── public-content.js
│   │   ├── home.js
│   │   ├── projects.js
│   │   ├── project-detail.js
│   │   ├── updates.js
│   │   ├── update-detail.js
│   │   ├── contact.js
│   │   └── admin/
│   │       ├── common.js
│   │       ├── auth.js
│   │       ├── content-manager.js
│   │       ├── projects.js
│   │       ├── updates.js
│   │       └── messages.js
│   └── images/
│       ├── profile.png
│       └── about.png
├── database.rules.json
├── firebase.json
├── .firebaserc.example
├── package.json
├── package-lock.json
├── vite.config.js
├── spec.md
├── context.md
└── README.md
```

Detail links use query-string routes: `project.html?slug=...` and `update.html?slug=...`.

## Do

- Keep all text content in Realtime Database; use Cloudinary only for project/update images.
- Keep private records under `/projects` and `/updates`; publish only through their `/public/...` projections.
- Update private and public paths atomically when content is published, unpublished, edited, or deleted.
- Enforce administrator access in Realtime Database rules, not only in the UI.
- Keep the sole admin email consistent in `configuration.js` and `database.rules.json`; require a verified Firebase Auth email.
- Configure the public Cloudinary unsigned preset with strict file and folder restrictions; front-end checks alone cannot restrict public uploads.
- Show loading, empty, success, and error states; do not show success unless Firebase/Cloudinary confirms the operation.
- Render user-managed text with safe DOM APIs such as `textContent`.
- Keep Firebase Admin credentials out of the repo and browser.
- Firebase web configuration is public and may be committed; secure access with Firebase Authentication and database rules.
- Keep GitHub Pages deployment static; deploy Firebase database rules separately when needed.
- Validate the Vite build, routes, access rules, and responsive UI after changes.

## Don’t

- Don’t use Supabase, Firestore, or Firebase Storage for this implementation.
- Don’t expose a Firebase Admin service account in the browser or a `VITE_` variable.
- Don’t assume unsigned Cloudinary uploads are admin-only; preset details are public and uploads can be abused.
- Don’t grant public reads to admin-only content or contact messages.
- Don’t expose drafts through public Realtime Database paths.
- Don’t let visitors update/delete messages after submission.
- Don’t rely on a front-end-only admin check.
- Don’t render database strings as HTML or allow non-HTTPS/non-Cloudinary image URLs.
- Don’t remove or rewrite unrelated user assets.

## Setup sequence

1. Install root dependencies.
2. Configure Firebase Web App, Realtime Database, Email/Password Auth, Firebase project selection, and database rules.
3. Configure the unsigned Cloudinary upload preset and restrict it as tightly as the account allows.
4. Create the sole admin Auth user and verify its email; no custom claim is used.
5. Deploy static pages through GitHub Pages; deploy database rules through Firebase.
