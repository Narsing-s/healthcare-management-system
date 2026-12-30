# Healthcare Management System

A full-stack healthcare operations starter built with React + Vite, MuleSoft 4, and Snowflake.

## Architecture

```text
Browser (React)
    |
    | HTTPS / JSON
    v
MuleSoft Healthcare API (CloudHub 2.0)
    |
    | JDBC / parameterized SQL
    v
Snowflake: MYDATABASE.PUBLIC
```

The first delivery provides patient registration/search, doctor directory, appointment scheduling, and a clinical-record foundation. Billing, prescriptions, identity/role controls, and notifications are represented in the database model and are intended for the next implementation phase. Do not use this starter with real patient data until authentication, authorization, audit controls, encryption, privacy review, and operational safeguards are implemented.

## Repository layout

- `frontend/` — React web application
- `mulesoft/` — Mule 4 API project (no RAML; explicit HTTP routes)
- `database/` — Snowflake DDL, seed data, and operational queries
- `.github/workflows/` — CI checks

## Snowflake setup

The project targets the existing database and schema:

- Database: `MYDATABASE`
- Schema: `PUBLIC`
- Warehouse: `COMPUTE_WH`

Run the SQL files in order using a Snowflake role with the required privileges:

1. `database/01_create_tables.sql`
2. `database/02_seed_demo_data.sql` (synthetic records only)
3. `database/03_reporting_queries.sql`

The SQL does not create a database or warehouse and does not change account-level settings.

## MuleSoft local configuration

Set these environment variables in the runtime (do not commit values):

- `SNOWFLAKE_ACCOUNT` — Snowflake account identifier, without protocol
- `SNOWFLAKE_USER`
- `SNOWFLAKE_PASSWORD`
- `SNOWFLAKE_ROLE` (optional; defaults to `ACCOUNTADMIN`)
- `SNOWFLAKE_WAREHOUSE` (defaults to `COMPUTE_WH`)
- `SNOWFLAKE_DATABASE` (defaults to `MYDATABASE`)
- `SNOWFLAKE_SCHEMA` (defaults to `PUBLIC`)
- `HTTP_PORT` (defaults to `8081`)

For CloudHub, configure these as protected application properties / secure properties. Never place credentials in GitHub source, workflow YAML, screenshots, or frontend variables. Frontend variables are public.

## Run frontend

```bash
cd frontend
npm install
npm run dev
```

Set `VITE_API_BASE_URL` to the MuleSoft API base URL, e.g. `http://localhost:8081/api`. Vite variables are public and must contain only the API URL, never database credentials.

## Build MuleSoft project

Open `mulesoft/healthcare-system-api` in Anypoint Studio 7.21+ with Mule 4.9.0, or build with Maven using your licensed Mule Maven Plugin configuration. The Snowflake JDBC driver and Mule DB connector are declared in the POM.

## API endpoints

- `GET /api/health`
- `GET /api/patients`
- `GET /api/patients` — list active patients
- `POST /api/patients` — register a patient; rejects an existing active phone number or email with HTTP 409
- `GET /api/doctors` — list active doctors
- `GET /api/appointments` — list appointments
- `POST /api/appointments` — schedule an appointment
- `POST /api/appointments/{appointmentId}/cancel` — cancel a scheduled appointment
- `GET /api/medical-records?patientId={id}` — list clinical records, optionally filtered by patient

All write endpoints require valid JSON. Patient registration performs a service-layer duplicate check against active phone numbers and email addresses. This check improves normal duplicate handling but is not a concurrency-safe uniqueness guarantee: Snowflake standard-table primary-key/unique constraints are informational, so concurrent requests can still race. Add a serialized/idempotent write strategy before production use. The current API does not yet implement patient update, patient-by-ID retrieval, doctor CRUD, appointment rescheduling, prescription, invoice, or payment endpoints.

The frontend must be configured with `VITE_API_BASE_URL` and the MuleSoft listener must be configured with an explicit CORS policy allowing only the deployed frontend origin and required methods/headers. CORS, authentication, and authorization must be verified at the deployed runtime; do not use wildcard origins with credentials.

## Incremental upgrade notes

- Existing tables and demo data are preserved; no destructive database migration is included.
- Patient age is derived in the frontend from `DATE_OF_BIRTH`, avoiding a redundant stored age value.
- Patient registration now returns HTTP 409 for an active record with a matching phone number or email.
- Validate the frontend build and MuleSoft Maven build in GitHub Actions before merging.
- Confirm CORS, API routing, Snowflake connectivity, and duplicate behavior against a non-production runtime before deployment.

## Security and compliance

This is a development foundation, not a certified EHR/EMR or HIPAA-compliant product. Use synthetic data only. Before real-world use, implement identity federation, least-privilege roles, patient consent, audit logging, encryption in transit/at rest, secrets rotation, retention/deletion policies, backup/restore, threat modelling, and applicable local privacy/legal requirements.

## Status

Initial repository scaffold. Deployment and live Snowflake connectivity require environment-specific configuration and validation.
