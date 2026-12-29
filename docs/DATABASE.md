# Database

The supplied fictional companies in [the CSV](../public/data/companies.csv) are authoritative.
The PostgreSQL table uses company_number as its primary key. A former name can be null. Incorporated
is a date. Capital is a whole number of rupees constrained to be nonnegative. Names may repeat.
See [the schema](../db/schema.sql) for the checks and indexes.

## Local disk

Run npm ci, then npm run db:seed with DATABASE_URL unset. This creates .filesure-pg in the checkout.
Run the command again to verify repeatability. Close the dev server before seeding the same folder.
Use npm run dev:api to open it. The local process also seeds on startup.

## External PostgreSQL

For a persistent hosted service, use a dedicated empty database and schema on a PostgreSQL server
you control. Supply its connection URL to the seed process as DATABASE_URL. The seed process reads
the process environment. It does not load Vite env files. Use the provider's TLS connection string.
Use a separate read-only role with schema usage and table SELECT for the application.
Set DATABASE_URL in the server's environment and redeploy. The client only reads VITE_DIRECTORY.
A local dev server may also read DATABASE_URL from .env.local. Never put it in a VITE_ variable.

The seed script validates every row before writing, creates the table and indexes, performs a
parameterised JSONB batch upsert and compares all seven returned fields against the input before
committing. A malformed input or unexpected extra row fails the import. The transaction rolls
back on any discrepancy. There is no delete step. Use a separate migration for a changed source
schema. The CIN key handles exact identity. Status, state and name indexes support direct SQL
lookups. This release reads the full list into the shared ranker because fuzzy terms need the
complete vocabulary.

## Hosted assessment

The deployment explicitly enables embedded PostgreSQL via FILESURE_EMBEDDED=1. The functions use
PGlite in memory. The CSV persists with the deployment. The database is recreated on cold start,
verified, then reused. A configured DATABASE_URL takes precedence. There are no public write routes.
The local disk import and deployed embedded snapshot were exercised. An independent managed
PostgreSQL instance was not provisioned. Supabase asked for reauthentication and Vercel had no
connected database. Plan for cold-start time and use a persistent provider before adding writes.

The read-only analytics route uses the same verified snapshot as search. Filtering, distribution calculations and comparison selection do not write to company tables. See [architecture](ARCHITECTURE.md).
