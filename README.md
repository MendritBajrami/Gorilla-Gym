# Gorilla Gym

Mobile-first Albanian/English website and member portal for Gorilla Gym in Fushë Kosovë. Built with Next.js App Router, TypeScript, Neon Postgres, Neon Managed Better Auth, and private Neon Object Storage.

## What is included

- Public website (`/`) with bilingual content (SQ/EN), pricing, FAQs, map, WhatsApp booking, and a local bilingual assistant that answers only from `lib/data.ts`.
- Supplements catalog (`/supplements`) with sample product cards and WhatsApp inquiry links.
- Machinery catalog (`/machinery`) with equipment categories and representative real equipment photos.
- Careers page (`/careers`) with open roles: Receptionist, Cleaner/Maintenance, and Fitness Trainer.
- Role application form (`/careers/apply/[role]`) reachable from the careers role cards; not indexed by search engines.
- Member auth (`/login`) with email/password registration, email verification code flow, profile (`/profile`), Fitness ID card, membership history, and renewal/upgrade requests.
- Staff area (`/staff/login`, `/staff`) with role-aware access for trainers, managers, and owner.

## Source of truth

`lib/data.ts` is the single source of truth for business facts shown by the site: location, phone, WhatsApp/Instagram links, opening hours, prices, supplement catalog entries, machinery entries, and FAQ content.

- Do not invent missing business facts or membership policies.
- Prices and opening hours are rendered from `lib/data.ts` across the site and chatbot.
- The supplements catalog is a sample in-gym catalog, not a confirmed live inventory system. The UI does not label the items as "demo", but catalog availability and pricing are subject to confirmation over WhatsApp.
- Machinery cards use representative real equipment photos from Unsplash (remote images configured in `next.config.ts`). Each card links to the Unsplash license/source and marks the photo as representative. The photos are intended to match the named equipment category, not to claim the exact physical machine model installed at Gorilla Gym.

## Roles and approval workflow

- New registrations start as `member`.
- A verified account whose email matches `OWNER_EMAIL` is promoted to owner by server logic.
- Owner: can manage roles, assign trainers, view members/requests/applications, and approve/reject membership requests.
- Manager: can view all members, assign trainers, submit membership requests for members, and review job applications/CVs.
- Trainer: can view only assigned members and submit membership requests for assigned members.
- Owner-only approval: approving a membership request creates a dated membership record; it does not auto-approve on request submission. Approval also requires the authenticated email to equal `OWNER_EMAIL`.

Server-side authorization is enforced in API routes (`/api/me`, `/api/membership-requests`, `/api/staff/*`). UI hiding is not the only control.

## Careers and CV privacy

- Public careers page lists the three requested roles.
- Application form collects basic personal info, city, work experience, and CV.
- CV upload accepts PDF/DOCX only, validates extension/signature, and limits size to 4 MB server-side.
- CVs are stored in a private Neon Object Storage bucket (`job-applications`); the object key is saved in Postgres. No public bucket access is used.
- CV download route (`/api/staff/jobs/[id]/cv`) requires an authenticated manager/owner session and streams the file privately.

## Database / Neon

`db/schema.sql` contains the SQL for:

- `leads` (website booking enquiries)
- `gym_users` (app users, role, generated fitness ID)
- `memberships` (approved membership records)
- `staff_assignments` (trainer/member assignments)
- `membership_requests` (owner-reviewed requests)
- `job_applications` (applications + private CV object key)

The production setup used for this project:

- Neon project: `gorilla-gym` (eu-central-1)
- Neon Auth: enabled (email/password, email OTP verification)
- Private Object Storage bucket: `job-applications`
- Vercel project: `gorilla-gym`

## Environment variables

Copy `.env.example` to `.env.local` for local development. Do not commit secrets.

Required for full functionality:

- `DATABASE_URL` - Neon Postgres connection string.
- `NEON_AUTH_BASE_URL` - Neon Auth base URL for the project/branch.
- `NEON_AUTH_COOKIE_SECRET` - random secret (32+ chars) for auth cookies.
- `OWNER_EMAIL` - owner account email (`mendritbajrami3@gmail.com` for this project).
- `AWS_ACCESS_KEY_ID` - Neon Object Storage access key.
- `AWS_SECRET_ACCESS_KEY` - Neon Object Storage secret key.
- `AWS_ENDPOINT_URL_S3` - Neon Object Storage S3 endpoint.
- `AWS_REGION` - region for Neon Object Storage (use `auto` unless Neon specifies otherwise).

If `DATABASE_URL` is missing, the public site still works and booking falls back to WhatsApp; member/staff/careers data features require the configured services. Auth is lazily configured so builds do not fail when auth variables are absent.

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Validation

```bash
npm run typecheck
npm run lint
npm run build
```

## Deployment (Vercel)

- GitHub repo: https://github.com/MendritBajrami/Gorilla-Gym
- Vercel project: `gorilla-gym` (connected to GitHub `main`)
- Configure the environment variables above in Vercel Production/Preview/Development as needed.
- Vercel Authentication / Deployment Protection may be enabled. A successful deployment does not mean the site is publicly reachable without Vercel access when protection is enabled. Do not disable protection without explicit authorization.

## Operational notes

- Booking form posts to `/api/leads` and also opens WhatsApp.
- Member/staff API routes return JSON errors and enforce auth/role checks.
- The owner account must register and verify email like any other account; the configured `OWNER_EMAIL` receives owner role on authenticated server-side profile sync.
- Neon Auth email verification currently uses Neon-managed email sending; configure custom SMTP in Neon Auth for production deliverability/limits.
- Neon Object Storage credentials should be rotated before expiry and updated in Vercel/local env.
