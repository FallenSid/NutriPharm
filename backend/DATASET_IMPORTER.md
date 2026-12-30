# NutriPharm dataset importer

`app.dataset_importer` validates and additively imports the ten reviewed JSON datasets using the existing SQLAlchemy models. It does not create tables, alter the schema, delete records, or update existing records. All datasets are processed in one transaction. A conflict aborts and rolls back the full run.

## Validate without a database connection

From `backend/`:

```powershell
python -m app.dataset_importer
```

This is the default mode. It reads `dataset_reviewed/`, validates shape, fields, values, duplicate keys/pairs, and cross-file references, then prints a JSON summary with `pending`, `excluded`, and `failed` counts. It does not read `DATABASE_URL` or connect to PostgreSQL.

The unresolved `MED_DABIGATRAN` → `ING_DABIGATRAN_ETEXILATE` medicine/ingredient pair is counted as excluded and omitted from database inserts. The JSON source file is not changed. Interaction verification status is copied as provided; the importer never promotes a row.

## Import after explicit approval

The database must already have the reviewed schema applied. Set `DATABASE_URL` to the intended database, then confirm its database name exactly:

```powershell
$env:DATABASE_URL = "postgresql+psycopg://USER:PASSWORD@HOST:5432/DATABASE_NAME"
python -m app.dataset_importer --apply --confirm-database DATABASE_NAME
```

`--apply` without a matching `--confirm-database` exits before opening a connection. Do not run this against the live NutriPharm database until the owner approves that operation. Do not run concurrent importer processes.

Existing exact rows are skipped. If a row with the same natural identity has different values, the importer fails instead of overwriting it. Because the existing schema does not store staging `external_key` values for most models, parent rows are matched by their available model identity fields; ambiguous matches fail closed.

## Tests

```powershell
python -m pytest
```

Unit tests cover current-file validation, empty arrays, malformed JSON, duplicate keys, missing references, and the dabigatran exclusion. PostgreSQL tests are skipped unless `NUTRIPHARM_TEST_DATABASE_URL` points to a disposable database whose name begins with `nutripharm_test_`. That database must already have the schema migrated. No actual NutriPharm database should be used for tests.

The importer was developed without a database connection. An import summary from a database run is not available until an explicitly approved import is performed.
