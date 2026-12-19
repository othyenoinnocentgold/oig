# OTHYENO INNOCENT GOLD Portfolio

Static, multi-page portfolio built with vanilla JavaScript, Vite, Firebase Realtime Database/Auth, and Cloudinary images. GitHub Pages or Firebase Hosting can host the frontend.

## Local setup

1. Install Node.js 22.12+. Install the [Firebase CLI](https://firebase.google.com/docs/cli) if you will deploy Firebase rules or Hosting.
2. Run `npm install` in the project root.
3. The Firebase Web App configuration is in `assets/js/configuration.js`; its values are public client settings and are included in the GitHub Pages build.
4. If deploying Firebase services, copy `.firebaserc.example` to `.firebaserc`; it selects the supplied project (`portfoli-6c6ae`). Change it only if deploying to a different project.
5. In Firebase, enable Email/Password Authentication and create a Realtime Database. Deploy the database rules with `firebase deploy --only database`.
6. Configure the unsigned Cloudinary upload preset as described below.
7. Run `npm run dev` for local work, then open the URL Vite prints (the admin sign-in is at `/admin/`). Do not open `admin/index.html` directly or serve the project root with VS Code Live Server: Firebase imports such as `firebase/auth` need Vite to resolve them. For production, run `npm run build` and serve/deploy the generated `dist/` folder.

The website uses Cloudinary unsigned uploads and does not require a Cloudinary API key or secret. Never put Firebase Admin credentials or service-account JSON in browser code.

## Pages

- `/` — Home
- `/projects.html` — Published projects
- `/project.html?slug=...` — Project details
- `/updates.html` — Published updates
- `/update.html?slug=...` — Update details
- `/contact.html` — Contact form
- `/admin/` — Admin sign-in
- `/admin/projects.html`, `/admin/updates.html`, `/admin/messages.html` — Admin tools

## Realtime Database layout and rules

Admin-editable records live under `/projects` and `/updates`. Published, visitor-readable projections live separately under `/public/projects` and `/public/updates`. The admin interface updates both paths atomically when publishing, unpublishing, editing, or deleting a record. This separation is intentional: Realtime Database rules grant access at paths and do not filter unpublished children out of a public collection.

Contact submissions are stored under `/contactMessages` using generated Firebase keys. Visitors can create a valid message but cannot read, modify, or delete messages. Administrators can read the inbox. `database.rules.json` restricts content writes and private reads to the verified Firebase Auth account `othyenoinnocentgold@gmail.com`.

Deploy rules with `firebase deploy --only database`. Do not loosen the rules to make a frontend query work.

## Firebase administrator account

In Firebase Authentication, enable Email/Password and create the user `othyenoinnocentgold@gmail.com`. Only this exact, email-verified account is authorized by the admin UI and Realtime Database rules; no custom claim or service-account setup is needed. On the first sign-in, the admin page sends an email verification link if the account is not yet verified.

## Cloudinary setup and upload security

1. In Cloudinary account `jbtupqfe`, configure upload preset `portfoli` in **unsigned** mode. Restrict allowed formats and file size (the admin UI also checks JPEG, PNG, WebP, and AVIF up to 5 MB per image, with up to 3 images per project or update).
2. The admin interface uploads directly from the browser using only the public cloud name and unsigned preset. No Cloudinary API key, API secret, or Firebase Functions deployment is required.

**Unsigned upload warning:** the preset name and cloud name are public. Anyone can submit uploads to this preset outside the admin interface, so apply the tightest restrictions available in Cloudinary and monitor account usage. Client-side file checks are not a security boundary.

Unsigned uploads do not provide authenticated asset deletion. Deleting a project/update or replacing its images only changes Firebase content; remove unused Cloudinary assets manually from the Cloudinary Media Library. The admin UI warns when manual cleanup may be needed.

## Content and image fields

Each project/update record stores text fields and an `images` array containing up to 3 `{ imageUrl, imagePublicId }` entries. The first image is also retained in the legacy `imageUrl` and `imagePublicId` fields for compatibility. Cards show the first image; detail pages show the full image gallery. Public pages deliver images with Cloudinary automatic format and quality transformations.

## Deployment

## GitHub Pages deployment

The workflow in `.github/workflows/deploy.yml` builds the site and publishes `dist/` to GitHub Pages when changes are pushed to `main` (or when manually run). In the GitHub repository, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. The Vite configuration uses relative paths so the site works from a repository subpath.

Add the GitHub Pages domain (for example, `username.github.io`) to Firebase Authentication's authorized domains. GitHub Pages only hosts the frontend; Firebase Realtime Database/Auth remain separate hosted services. The existing `npm run deploy` command builds and deploys Firebase Hosting and database rules.

## Firebase deployment

Run `npm run deploy` after selecting the Firebase project. This builds the site and deploys Firebase Hosting and Realtime Database rules. Hosting serves the `dist/` folder. Use HTTPS in production.

The contact form has input validation and database rules but no CAPTCHA/rate limiting in this initial version. Enable Firebase App Check and add additional abuse controls before broad public promotion if spam becomes an issue.
