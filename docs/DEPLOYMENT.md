# Connect and deploy

The dedicated IGUA.DEV Supabase project is `mhwdotaiyytaurbbptfv`. Its migration history matches the migrations in this repository. For local development, use the project's Data API URL and publishable key in `.env.local` and set `NEXT_PUBLIC_SITE_URL=http://localhost:3000`. Vercel setup is documented separately below.

## Supabase

1. Select or create a dedicated IGUA.DEV project. Confirm organization, region, plan and ownership first; do not reuse an unrelated connected project.
2. Check installed CLI help, link the intended project and inspect existing tables/migrations before applying the supplied migration. Start with a fresh staging project. Apply migrations using the supported CLI/MCP migration workflow, then run Supabase database security/performance advisors.
3. Keep `private` out of exposed Data API schemas. The migration explicitly grants required table/function access with RLS. Check a published event, owner profile, non-owner project, organizer and administrator using real sessions.
4. Configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, server-only `SUPABASE_SECRET_KEY`, `RATE_LIMIT_SECRET` (32+ random characters), and `NEXT_PUBLIC_SITE_URL=https://www.iguazu.dev` in Production. Preview deployments can omit it (they use `VERCEL_URL`). Do not prefix server secrets with NEXT_PUBLIC_. Rebuild after changing public values.
5. Apply the Pollar identity migration to the dedicated project before deploying the new sign-in flow. Supabase Auth must keep email enabled for the server-to-server session exchange. Public signup can be disabled since Pollar supplies the authenticated identity. The application needs no Supabase email template or SMTP for sign-in.
6. Bootstrap the first administrator in a trusted SQL console after authenticating that person and verifying their auth user UUID:

```sql
-- Replace the literal only after verifying the intended IGUA.DEV user.
insert into public.member_roles(member_id,role)
values ('<verified-auth-user-uuid>'::uuid,'admin')
on conflict(member_id,role) do nothing;
```

Self-assignment through onboarding is deliberately impossible. The admin UI forbids demoting your own admin account.

The resource catalog migration loads the existing public links into `public.resources`. Apply it to the dedicated Supabase project before deploying the database-backed catalog. The bundled catalog remains available for unconfigured previews and environments awaiting this migration.

## Pollar

Set `NEXT_PUBLIC_POLLAR_PUBLISHABLE_KEY` to the app's publishable key. The local `POLLAR_PUSHABLE_KEY` name also works. Use a Pollar Testnet app and allow `http://localhost:3000` under Build → Domains for local verification. Enable the intended sign-in methods and choose the wallet provisioning and funding policy in Pollar's dashboard. The IGUA.DEV flow uses only the publishable key.

`/login` and `/join` use the Pollar panel for Google, GitHub, Stellar wallets, and Pollar email codes. Enable all four methods in the Pollar dashboard and allow the exact app origin configured as `NEXT_PUBLIC_SITE_URL`. IGUA.DEV validates the DPoP-bound session directly with Pollar, maps the verified provider identities to a Supabase member, and opens a server-managed session. First-time members create their IGUA.DEV profile, then continue to their intended page. Returning members keep their existing profile and roles. Reloads and navigation use the app session cookies.

An existing email-based member can reuse their account with Pollar email sign-in at their previously confirmed address. A social account display email by itself does not establish mailbox ownership. Provider identities that Pollar links into the same account can share the same IGUA.DEV member. If Pollar reports identities that already point to separate members, the exchange stops for a verified account merge. Wallet-only members can use the dashboard for event status and can receive event emails once their Pollar account has a verified mailbox.

## Resend / email processing

Verify an owned sending domain in Resend. Configure `RESEND_API_KEY`, `RESEND_FROM` and a random `CRON_SECRET`. The cron endpoint requires `Authorization: Bearer <CRON_SECRET>` and never accepts unauthenticated calls. `vercel.json` requests a ten-minute schedule; select a hosting plan that supports that frequency, or use a scheduler with the same secret. Registration commits even if delivery is delayed because the email is durably queued in the registration transaction. The UI shows confirmed/waitlisted status immediately.

Inspect failed jobs with an authorized database console, never a browser/public client:

```sql
select id,kind,attempts,created_at from private.email_outbox
where sent_at is null and attempts >= 8;
```

Investigate delivery configuration before resetting `attempts` and `lease_until` for specific IDs. Alert on backlog/exhausted attempts. There is no claim of automatic notification delivery before Resend and the scheduler are connected.

### Mail DNS for iguazu.dev

Publish records in the authoritative Vercel DNS zone for `iguazu.dev`. Check the envelope sender domains of every legitimate sender before changing SPF or DMARC.

- If the domain and its subdomains send no mail, publish `TXT @ "v=spf1 -all"` and `TXT _dmarc "v=DMARC1; p=reject"`. [Guidance for domains without mail](https://www.ncsc.gov.uk/blog-post/protecting-parked-domains)
- Before enabling Resend, publish the SPF and MX records for its configured return-path subdomain and the DKIM record shown in the Resend dashboard. Keep one SPF record per hostname. The apex can keep `v=spf1 -all` if no sender uses it as the envelope sender. [Resend domain verification](https://resend.com/docs/dashboard/domains/introduction)
- If mail is already in use and alignment is unverified, start with `TXT _dmarc "v=DMARC1; p=none"` and add `rua` only for an approved reporting mailbox. Confirm SPF or DKIM alignment for each legitimate sender in delivered messages, then move to `p=quarantine` and `p=reject`. Verify the published TXT records for the apex, `_dmarc`, and the configured SPF and DKIM hostnames. [DMARC rollout guidance](https://www.ncsc.gov.uk/collection/email-security-and-anti-spoofing/recommended-implementation-plan)

## Vercel / observability

The public origin is **https://www.iguazu.dev**. Point both `iguazu.dev` and `www.iguazu.dev` at the Vercel project; the app 308s the apex host to `www`. Import the repository as a Next.js project and use `npm ci`, `npm run build`. Choose a supported Node runtime >=22.12 (prefer current LTS). Set `NEXT_PUBLIC_SITE_URL=https://www.iguazu.dev` on Production so Open Graph and auth redirects match. Sitemap and robots already hard-code that origin. After deploy, submit `https://www.iguazu.dev/sitemap.xml` in Search Console. Add remaining environment variables separately for preview and production, with distinct Supabase projects where practical. Do not expose production credentials in preview builds.

Set Sentry DSN and optional build token/org/project to enable instrumentation and sourcemaps. Sentry 11 uses `@sentry/nextjs/config` and granular `dataCollection`; this app disables collection of users, cookies, headers, bodies, query strings, database payloads and stack variables. Vercel Analytics activates only on Vercel. Verify actual monitoring events and ensure sensitive data is scrubbed before enabling production traffic.

### Brand domain and HTTPS

- Register `igua.dev` under the community's registrar account after confirming availability, price, and renewal settings. Once a TLS certificate is active, configure a permanent redirect to `https://www.iguazu.dev` that preserves paths and query strings. If the alias has no mail service, apply the no-mail SPF and DMARC records to its own DNS zone. [Vercel registrar and domain setup](https://vercel.com/docs/domains/registrar-api)
- After deploying HSTS, check both `https://iguazu.dev/` and `https://www.iguazu.dev/` for `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`, including the apex redirect response. Confirm the first redirect from HTTP upgrades to HTTPS on the same host. `iguazu.dev` already inherits browser preloading from `.dev`. [HSTS preload status](https://hstspreload.org/api/v2/status?domain=iguazu.dev)

## Before opening registration

- Publish verified organizer identity and a contact channel in privacy/community pages; review the privacy text for the actual operating entity and retention process.
- Exercise all four Pollar methods with new and returning accounts. Check localized profile setup, dashboard access after saving, hard reload before and after setup, and sign-out on desktop and mobile. Pollar email sign-in should ask only for the Pollar code.
- Test new member onboarding, opt-in directory visibility, private preferences, avatar upload, project ownership/moderation and member/admin route boundaries through the real Data API.
- Exercise a published event from creation through registration, waitlist, cancellation, promotion, email, attendee export and attendance.
- Run Supabase advisors and confirm no public write grants or unexpected schema exposure.
- Verify domain, HTTPS, canonical URL, OG image, sitemap, final copy, keyboard flows and contrast. Measure Core Web Vitals against deployed content; no score is promised by local visual review.
- Establish backups, logs, delivery alerts and a person responsible for deletion requests.

## Deletion operations

The settings screen records an account deletion request and immediately hides the public profile. An admin sees requests in member management. Verify the requester, remove their Storage files with server-authorized tools, revoke sessions/sign out, then delete their auth account. Cascades remove profile-owned records; audit actor identifiers become null. Deleting auth alone does not invalidate issued access tokens instantly, so use short expiry and revoke active sessions. Confirm deletion with the member through the verified channel. This is intentionally a manual workflow until operational requirements are agreed.
