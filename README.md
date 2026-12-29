# ScottyGoldenBell

ScottyGoldenBell is a private golf collection with a searchable catalogue, inquiries, customer interest lists and an owner console. It uses Next.js App Router, TypeScript, Tailwind CSS, Neon Postgres and Drizzle ORM.

The public site supports English (`/en`), Traditional Chinese (`/zh-hant`), Simplified Chinese (`/zh-hans`), Vietnamese (`/vi`), Thai (`/th`), Malay (`/ms`) and Indonesian (`/id`). Opening a localized URL saves that language in the browser for a year.

At `/`, the saved language wins. For first visits, the Vercel country headers select Vietnamese in Vietnam, Thai in Thailand, Malay in Malaysia, Indonesian in Indonesia, Traditional Chinese in Hong Kong, Taiwan and Singapore, and Simplified Chinese in mainland China. Other visitors in Asia get Simplified Chinese and other regions get English. Without location data, including local development, the site uses the default in Admin → Settings. The admin console and its default-language choices remain English and the two Chinese variants.

The four additional languages include translations for the built-in categories and catalogue descriptions. A stored product translation takes priority. Custom or edited English content is shown in English until a translation is available.

## Local development

Use npm with Node.js 22.13 or newer in the 22.x series, or Node.js 24 or later. If the project root has no `.env` file, copy `.env.example` to `.env`. On Windows use `Copy-Item .env.example .env` in PowerShell. Keep local credentials out of Git.

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Leave `DATABASE_URL` empty to browse the built-in sample collection. Images load from Picsum. In this mode, the inquiry form shows a confirmation without saving the message. Customer sign-up and database writes are disabled.

### Owner login

Run `npm run admin:hash`, enter your password twice, then restart the server and open [the admin login](http://localhost:3000/admin/login). The command saves a bcrypt hash and generates a session secret if needed. It updates `.env.local` if that file exists, otherwise it updates `.env`. Next.js gives values in `.env.local` priority, including empty strings.

### Persistent data and customer accounts

1. Set `DATABASE_URL` to a **development** Neon branch. The app uses the Neon HTTP driver.
2. Set `BETTER_AUTH_URL` to the local origin, normally `http://localhost:3000`. If `BETTER_AUTH_SECRET` is empty, generate a separate secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"` and save it in `.env`.
3. Run `npm run db:migrate`. To populate a fresh development branch, optionally run `npm run db:seed`. The seed replaces matching catalogue records, translations and image lists. Keep it away from production data.
4. Restart the server. Try [customer signup](http://localhost:3000/en/account/signup) or open **Admin → Settings** to manage the console language and public contact channels.

### Product images

To test uploads, set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` for a development Cloudinary account. The admin editor uploads JPEG, PNG and WebP files with a short-lived signed request. Postgres stores image metadata. Removing an image and saving a product can delete the corresponding Cloudinary asset.

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium --only-shell
npm run test:e2e
```

The public Playwright tests expect the built-in sample catalogue. Run them with `DATABASE_URL` empty. The authenticated write test requires a disposable Neon branch and `E2E_ADMIN_PASSWORD` in the test process environment.

## Deployment

For Tencent EdgeOne Pages, Vercel or Netlify, select Next.js at the repository root, install dependencies with `npm ci` and build with `npm run build`. For standard Node hosting, run `npm run start` after building.

Configure production secrets and URLs separately. The recommended Neon region is AWS Asia Pacific (Singapore). Apply migrations and verify the published catalogue images and contact details before accepting inquiries. Replace Picsum placeholders with managed Cloudinary images or local files such as `public/images/putters/atelier-01/01-front.webp`.
