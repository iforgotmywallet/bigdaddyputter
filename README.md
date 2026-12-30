# ScottyGoldenBell

ScottyGoldenBell is a private golf collection with a searchable catalogue, inquiries, customer interest lists and an owner console. It uses Next.js App Router, TypeScript, Tailwind CSS, Neon Postgres and Drizzle ORM.

The public site supports English (`/en`), Traditional Chinese (`/zh-hant`), Simplified Chinese (`/zh-hans`), Vietnamese (`/vi`), Thai (`/th`), Malay (`/ms`) and Indonesian (`/id`). Opening a localized URL saves that language in the browser for a year.

At `/`, a language the visitor has picked wins. Otherwise the Vercel country header selects Traditional Chinese in Hong Kong, Macau, Taiwan and Singapore, Simplified Chinese in mainland China, Vietnamese in Vietnam, Thai in Thailand, Malay in Malaysia and Brunei, and Indonesian in Indonesia. Elsewhere the browser language is used when the site supports it, then English. Without location data, including local development, the browser language comes first, then the default in Admin → Settings. Only a picked language is remembered. Links to a specific language always open in that language and offer the visitor their own. The admin console and its default-language choices remain English and the two Chinese variants.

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

### Listing languages and translation

The owner writes each listing once, in Chinese or English. **Translate to all languages** in the editor fills in the seven visitor languages using the Claude API, and nothing is stored until the owner saves. `putter_translations` holds one row per language plus an `original` row, so another language needs no schema change. Fields without a translation show the original text. Editing the original marks its translations as needing an update.

Set `ANTHROPIC_API_KEY` on the server to enable translation. On a development machine, run `ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart`. Listing text is sent to Anthropic. Serial numbers, prices and private source records are not.

The host must allow the `/api/admin/translate` request to run for up to two minutes. When upgrading an existing database, run `npm run db:migrate` before deploying the new code.

### Product photos and videos

Videos can be MP4, MOV or WebM up to 100 MB. The admin browser saves a still frame as the poster and the original file is what visitors play, so H.264 MP4 is the safest choice. The first photo stays the catalogue cover.

Files are stored in the S3 bucket `amzn-s3-bigdaddyputter` (`us-east-1`) under `bigdaddyputter/products/`, with videos and their posters in `bigdaddyputter/products/videos/`. Set `S3_ACCESS_KEY_ID` and `S3_SECRET_ACCESS_KEY` to enable uploads. To use a separate development bucket, also set `S3_BUCKET` and `S3_REGION`, both when building and when running.

The admin editor uploads straight to S3 with a short-lived signed request. Postgres stores image metadata. Removing an image and saving a product can delete the corresponding S3 object. The bucket needs:

- a bucket policy that allows public `s3:GetObject` on `bigdaddyputter/products/*`
- a CORS rule that allows `POST` from every origin that serves the admin
- an IAM user for the keys above, allowed only `s3:PutObject` and `s3:DeleteObject` on `bigdaddyputter/products/*`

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

Configure production secrets and URLs separately. The recommended Neon region is AWS Asia Pacific (Singapore). Apply migrations and verify the published catalogue images and contact details before accepting inquiries. Replace Picsum placeholders with images uploaded in the admin or local files such as `public/images/putters/atelier-01/01-front.webp`.
