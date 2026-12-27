# Wishwell

A private, mobile-first wishlist and savings planner built with Next.js App Router, TypeScript, Tailwind CSS, Server Actions, and Neon Postgres.

## Run locally

1. Create a free Postgres project on [Neon](https://neon.tech/) and copy its pooled connection string.
2. Copy `.env.example` to `.env.local`. Set `DATABASE_URL`, choose a private `APP_PASSCODE`, and replace `AUTH_SECRET` with a random value of at least 32 characters. For example, generate one with:

   ```bash
   node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
   ```

3. Apply the migrations from the repository root. For a new database, run both in order:

   ```bash
   psql "$DATABASE_URL" -f db/migrations/001_initial.sql
   psql "$DATABASE_URL" -f db/migrations/002_remove_saved_tracking.sql
   ```

   On PowerShell, use:

   ```powershell
   psql $env:DATABASE_URL -f db\migrations\001_initial.sql
   psql $env:DATABASE_URL -f db\migrations\002_remove_saved_tracking.sql
   ```

   If you already ran the initial migration, run only `002_remove_saved_tracking.sql`. Alternatively, paste the migration file contents into the Neon SQL Editor and run them in order. The second migration removes the old saved-balance column.

4. Start the app:

   ```bash
   npm install
   npm run dev
   ```

   Open `http://localhost:3000` and unlock it with your `APP_PASSCODE`.

## Database migrations

Apply numbered SQL migration files in order to a new Neon database; an existing database should apply only migrations it has not received yet. In particular, apply `db/migrations/002_remove_saved_tracking.sql` to remove the old saved-balance column. Keep a copy of the migration history with your deployment.

## Verify

```bash
npm test
npm run lint
npm run build
```

## Deploy free on Vercel

1. Push this project to a Git provider and import it into [Vercel](https://vercel.com/new).
2. In Vercel project settings, add `DATABASE_URL`, `APP_PASSCODE`, and `AUTH_SECRET` under **Environment Variables** for Production (and Preview/Development if needed).
3. Run any unapplied migration files against the same Neon database using the Neon SQL Editor or `psql`; existing databases need `002_remove_saved_tracking.sql`.
4. Deploy. Vercel builds with `npm run build`; future pushes redeploy automatically.

Keep the Neon connection string, passcode, and signing secret private. Changing `AUTH_SECRET` signs out existing sessions. The session cookie is HTTP-only, signed, and expires after 30 days.
