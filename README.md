# Chennai Real Estates

A single-broker property catalogue for Madipakkam and nearby Chennai localities. Visitors can browse sale, rent and lease listings, explore areas and send enquiries. An authorized broker can manage property listings, keep one customer record per phone number, and follow up on each independently managed enquiry.

## Documentation

- [Technical overview and engineering onboarding](docs/TECHNICAL_OVERVIEW.md) — architecture, schema, security, development and operations.
- [Website user guide](docs/USER_GUIDE.md) — instructions for property seekers and brokers.

The application source and checked-in migrations are the source of truth. These documents describe the current working-tree implementation. Production deployment has not been verified.

The broker dashboard includes a closed-deal ledger and financial summary. Direct ledger writes are restricted to the broker-checked conversion operation; new live lead conversions require a deal, sales already marked sold cannot be closed again, and a lead with a deal cannot be reopened. The ledger migration was applied to the current staging project through its SQL editor on 2026-11-29, and a broker conversion was verified in a browser. The SQL editor application did not register a migration-history entry. A previously proposed alternative brokerage schema is incompatible with this ledger; inspect each target before applying the migration.

## Current functionality

- Public pages read available and under-offer properties and active areas through a session-independent anonymous Supabase client. Catalogue filters cover locality, transaction, category, configuration, bedrooms, price, facing and keywords.
- Property details include public listing information, related properties and an enquiry form. General enquiries are available from the contact page; a property enquiry carries an explicit property ID.
- Enquiries go through a validated Server Action and the `submit_public_lead` database function, which resolves or creates the customer and creates a lead, initial activity and persistent broker notification together. Anonymous users do not receive direct lead-table access.
- The same normalized phone number reuses an existing customer. That person can hold several enquiries, each with its own property, message, status, notes and activity history. The public function still returns no customer or lead identifiers.
- Broker login and admin pages use Supabase Auth, verified broker claims and row-level security. Broker property create, edit and availability updates, and lead status updates and notes, are connected to Supabase. The inbox searches and filters lead history in database-backed pages of 25, with exact matching and overall counts.
- A broker-only Customers workspace lists customers with server-side search, sorting and 25-row pages, shows repeat-enquiry and activity metrics, and opens a customer's complete enquiry history. Customer name, phone and email can be edited; a phone number already owned by another customer is rejected instead of merging histories. Customers derived only from seeded demo enquiries are read-only.
- The admin dashboard shows database property counts and recent listings. Brokers can add, edit and activate or deactivate areas. Demo enquiries remain labeled and read-only through the application.
- Recording a deal during lead conversion saves the sale or rental outcome, brokerage due and received, and a closing activity atomically. Amounts accept comma/₹ formatting, are validated with field-level errors shared by the dialog and server action, and the dialog shows the listing's brokerage terms. A dedicated **Deals** workspace lists, searches and filters the ledger and updates later cumulative receipts, closing dates, receipt references and notes. The dashboard displays financial totals and recent deals.

## Current limitations

- Property illustrations and selected image previews are not uploaded property photographs. Storage and image uploads are not implemented.
- Seeded sample properties are ordinary database records with no demo marker and are included in property counts. Public catalogue filtering has no application pagination; backend response limits can affect large catalogues. The broker inbox and customer directory use server-side pagination.
- Customer identity is matched by phone number only. Names and emails are never used to merge records, ambiguous numbers are not guessed at, and two customers are never merged automatically. A customer derived only from seeded demo enquiries is read-only.
- Contact details in the site configuration are placeholders. WhatsApp links appear only when configured.
- The enquiry honeypot and one-minute duplicate guard are not comprehensive abuse protection. The anonymous enquiry function is directly callable; production abuse controls still need a design and verification.
- JavaScript-disabled enquiry behavior, deployment settings, monitoring, backups, privacy and retention procedures require verification.
- In-app notifications are shared between broker accounts; email, WhatsApp, SMS and push alerts are not implemented. No appointment booking is implemented. Confirm property details, prices and availability with the broker.
- Brokerage payments are stored as one cumulative amount on each deal. The **Deals** workspace can update the cumulative received amount, receipt reference, notes, amounts and closing date; there is no receipt-by-receipt payment ledger. Monthly revenue is attributed to the closing month rather than individual receipt dates.
- Staging contained no recorded migration history or built-in backups when checked on 2026-11-29. Reconcile its history and establish a verified recovery path before future migrations. Staging contains a clearly labelled ledger test deal that affects financial totals.

## Technology

Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, Supabase Auth and PostgreSQL. The project uses locally maintained UI primitives, Lucide icons and focused Node-based test harnesses. Exact dependency versions are in `package.json` and `package-lock.json`.

## Local setup

Install Git, npm and Node.js 22 or a later compatible version. This requirement accounts for the locked Supabase dependencies as well as Next.js.

```powershell
npm ci
Copy-Item .env.example .env.local
# Set the variables listed below using your own nonproduction configuration.
npm run dev
```

Open `http://localhost:3000`. Use a dedicated local or staging Supabase project with the required migrations and an authorized broker account. Do not use production data for development tests.

| Environment variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL; required when a client is created. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable project key; required when a client is created. RLS enforces access. |
| `NEXT_PUBLIC_SITE_URL` | Site URL for metadata; defaults to the local URL. |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Optional number for WhatsApp links. |

The Supabase settings are validated lazily by `src/lib/env.ts`. Restart the dev server after changing them; public environment values may be embedded at build time. Never put secret or service-role credentials in a `NEXT_PUBLIC_` variable or commit `.env.local`.

## Routes

| Public | Broker / admin |
| --- | --- |
| `/` — home | `/admin/login` — broker sign-in |
| `/areas` — area directory with public listing counts | `/admin/dashboard` — overview |
| `/areas/[slug]` — area guide, filters and available properties | `/admin/properties` — property management |
| `/properties` — permanent redirect to `/areas` | `/admin/properties/new` and `/admin/properties/[id]/edit` |
| `/properties/[slug]` — public property detail | `/admin/leads` — enquiry inbox |
| `/how-it-works` — process overview | |
| `/contact` — general or property-context enquiry | |
| | `/admin/customers` — customer directory |
| | `/admin/customers/[id]` — customer details and enquiry history |
| | `/admin/areas` — area management |

`/admin` redirects to the dashboard. Admin pages and actions enforce broker authorization in addition to the route proxy.

## Development and checks

```powershell
npm run dev
npm run typecheck
npm run lint
npm run build
npm run start
npm run test:e2e
npm run test:e2e:ui
```

`npm run start` serves an existing production build. Focused tests are run directly with Node; for example:

```powershell
node tests/broker-dashboard-areas.test.cjs
node tests/broker-notifications.test.cjs
node tests/public-lead-action.test.cjs
node tests/public-lead-rpc.test.cjs
node tests/contact-prehydration.test.cjs
node tests/lead-history.test.cjs
node tests/lead-read.test.cjs
node tests/lead-actions.test.cjs
node tests/deal-actions.test.cjs
node tests/customer-validation.test.cjs
node tests/customer-queries.test.cjs
node tests/customer-actions.test.cjs
node tests/customer-schema.test.cjs
node tests/property-actions.test.cjs
node tests/property-form-adapter.test.cjs
node tests/property-brokerage.test.cjs
node tests/property-list-refresh.test.cjs
node tests/property-pages.test.cjs
```

These harnesses include mocks and static checks; they do not replace browser or database integration testing. `tests/sql/public-lead-rpc.sql`, `tests/sql/broker-notifications.sql`, `tests/sql/customer-centric-enquiries.sql`, and `tests/sql/ledger-conversion-security.sql` are separate verification scripts for a disposable database. Review each script and target before running it; rolled-back inserts can still consume sequence values. Do not run test writes against production. The ledger SQL and concurrent conversions were tested locally with simulated Supabase roles; one partially paid conversion was also checked through the staging-backed browser. Broader customer and notification scenarios still require independent verification.

### Browser end-to-end tests

`npm run test:e2e` runs the Playwright suite in `tests/e2e` against the app; `npm run test:e2e:ui` opens the interactive runner. The suite starts its own dev server on `http://localhost:3100` with `NEXT_DIST_DIR=.next-e2e`, so it can run beside a normal `npm run dev` on port 3000.

Configuration is read from `.env.test.local`, which is gitignored:

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
TEST_BROKER_EMAIL=
TEST_BROKER_PASSWORD=
```

Point these at a nonproduction project and a broker account on it. Never run the writing specs against production. The setup project signs in once through the real login form and saves the session in `playwright/.auth/broker.json`; every admin spec reuses it. The public specs cover navigation, localities, area scoping, property details, static pages and the contact form on desktop Chromium and a mobile viewport. The admin specs cover authentication, a draft-to-published property lifecycle with an edit, and read-only smoke checks of the areas, enquiries, customers and deals views.

Test-created properties are titled with an `E2E ` prefix and test enquiries use a dedicated phone number. Each spec deletes its own rows through a signed-in broker session (`@supabase/supabase-js`, no service-role key), and a global teardown sweeps anything a failed run left behind. Deals have no direct delete grant, so the suite reads them but never creates one. Missing area and property slugs return HTTP 404, and the suite asserts both that status and the not-found UI.

## Database and security

The checked-in migrations, including notifications, customer-centric enquiries and the fresh-database deals ledger, are in `supabase/migrations/`. Apply and verify them in a nonproduction environment before relying on these features. The customer migration adds a `customers` table, a nullable `leads.customer_id` link, a broker-only summary view, notification customer context and an updated public submission function. It preserves existing lead IDs, statuses, sources, messages, notes, activities and demo markers while creating one customer per normalized phone. `supabase/seed.sql` contains sample data. Do not rewrite an already-applied migration. Confirm the target and migration history before applying a reviewed forward migration, and verify grants and policies in a disposable environment.

Anonymous property reads exclude the private `description`, `address` and `whatsapp_reference` columns. Broker operations use a request-bound client and server-side role checks. Public enquiries use a separate cookie-free anonymous client and a narrow database function. See the [technical overview](docs/TECHNICAL_OVERVIEW.md) for the full access model, migration notes and known operational gaps.

No production deployment, hosting configuration, backup schedule or monitoring integration is established by this README; verify the actual environment with the project owner before release.
