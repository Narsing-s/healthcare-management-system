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
- `GET /api/patients/{id}`
- `POST /api/patients`
- `PUT /api/patients/{id}`
- `GET /api/doctors`
- `GET /api/appointments`
- `POST /api/appointments`
- `GET /api/medical-records?patientId={id}`

All write endpoints require valid JSON. Patient and appointment validation is implemented in the Mule flow. Production authentication/authorization is not yet implemented; do not expose the API publicly until it is.

## Security and compliance

This is a development foundation, not a certified EHR/EMR or HIPAA-compliant product. Use synthetic data only. Before real-world use, implement identity federation, least-privilege roles, patient consent, audit logging, encryption in transit/at rest, secrets rotation, retention/deletion policies, backup/restore, threat modelling, and applicable local privacy/legal requirements.

## Status

Initial repository scaffold. Deployment and live Snowflake connectivity require environment-specific configuration and validation.
