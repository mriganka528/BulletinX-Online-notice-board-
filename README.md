# BulletinX

BulletinX is a fast, SEO-friendly digital notice board for campus announcements, events, opportunities, and subscriber communication.

## Stack

- Next.js 15 App Router and React 19
- PostgreSQL with Prisma
- Clerk for existing admin accounts, with optional database-backed password sign-in
- Nodemailer SMTP for verification, password reset, and notifications
- Cloudinary for notice documents
- Tailwind CSS and shadcn/ui

## Local setup

1. Install Node.js 20 or newer.
2. Install dependencies:

   ```bash
   npm install --legacy-peer-deps
   ```

3. Configure `.env` (keep it private):

   ```env
   DATABASE_URL="postgresql://..."
   APP_URL="http://localhost:3000"
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="..."
   CLERK_SECRET_KEY="..."
   SMTP_HOST="smtp.gmail.com"
   SMTP_PORT="465"
   SMTP_SECURE="true"
   SMTP_USER="..."
   SMTP_PASSWORD="..."
   SMTP_FROM="BulletinX <no-reply@example.com>"
   NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="..."
   NEXT_PUBLIC_CLOUDINARY_PRESET_NAME="..."
   NEXT_PUBLIC_PDF_HOST_URL="..."
   ```

   SMTP credentials and database URLs must never use `NEXT_PUBLIC_` or be committed to Git.

4. Apply the Prisma migrations and generate the client:

   ```bash
   npx prisma migrate deploy
   npx prisma generate
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

For installations using database passwords and SMTP, the first admin can register at `/register-admin`. After the first administrator is created, new administrators are added from workspace settings. Every admin must verify their email before signing in.

## Admin authentication

Existing Clerk accounts keep access through the original Clerk ID. Password sign-in uses short-lived, database-backed sessions stored in an HttpOnly cookie. Passwords are hashed with Node.js `scrypt`; password reset and email verification tokens are random, single-use, hashed database records with expiration. Admin APIs use the same server-side authorization boundary as the admin layouts.

Routes:

- `/sign-in`
- `/forgot-password`
- `/reset-password?token=...`
- `/verify-email?token=...`
- `/admin`

Existing Clerk-era admin rows keep their IDs and nullable `clerkId` values so notices remain intact. Use the configured Clerk sign-in for those accounts. SMTP is required for email delivery, password recovery, and creating administrators with database passwords.

## Publishing and public routes

- Start from a template or duplicate an existing notice in the admin workspace. Notices can be published immediately, kept as drafts, scheduled, pinned, archived, or hidden after an expiry time. The editor uses UTC.
- Set an event or deadline to enable a calendar download. Readers can also save notices in their browser and follow the public RSS feed at /feed.xml.
- Open /display for a full-screen rotating board. It reads from the same live board as the public site.
- Apply the publishing migration to enable scheduling, pinning, expiry, and calendar links. Existing notices remain readable during rollout. Set APP_URL to the public origin so canonical links, the sitemap, share previews, and calendar links use the correct host.

## Teams, reader bookmarks, and appearance

- Apply the teams and saved notices migration to enable team workspaces and database bookmarks. Existing notices stay in the General board. Publishing teams share the existing subscriber directory.
- Create teams from the admin sidebar. Owners can add existing administrators by email, remove publishers, or transfer ownership. Team notices publish to the main board and to a team-specific public link.
- Reader sign-up and sign-in use the configured Clerk application. Saved notices follow the signed-in account. Existing bookmarks can be imported from the Saved notices page after sign-in.
- Public and admin color palettes are stored separately in the browser. Light, dark, and system mode can be changed from either appearance menu.

## Checks

```bash
npx tsc --noEmit
npm run lint
npm run build
```
