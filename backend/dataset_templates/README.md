# NutriPharm catalogue datasets

The ten JSON files below are populated staging datasets, not merely illustrative templates. Structural validity does not establish product identity, food composition, source support, or clinical accuracy. In particular, all interaction rows currently have `verification_status: "unverified"`; some reviewer notes identify recalled citations that have not been retrieved, most interaction rows have no linked source, and food-component links do not identify row-level sources. Do not treat interaction content as reviewed clinical evidence or load it into a live catalogue until a qualified review has checked each claim and its supporting source. See `../dataset_reviewed/dataset_reaudit_report.md` for the fresh structural and provenance audit.

## Files and model fields

Each JSON file is an array of objects. `id`, `created_at`, and `updated_at` are database-generated and omitted. Every `external_key` and relationship `*_key` is import-only: none is a SQLAlchemy column. Resolve those keys to generated integer IDs, then strip the staging keys before creating model rows.

1. **`medicines.json` — `medicines`**
   - `external_key`: import-only unique string.
   - `name`: required string, max 200; indexed.
   - `generic_name`: required string, max 200; indexed.
   - `drug_class`: optional string, max 200.
   - `description`: optional text.
   - `aliases`: string array, default `[]`.
   - `is_active`: boolean, default `true`.

2. **`active_ingredients.json` — `active_ingredients`**
   - `external_key`: import-only unique string.
   - `name`: required string, max 200; unique.
   - `aliases`: string array, default `[]`.
   - `drug_class`: optional string, max 200.

3. **`medicine_ingredients.json` — `medicine_ingredients`**
   - `medicine_key`: required import reference to `medicines.external_key`.
   - `ingredient_key`: required import reference to `active_ingredients.external_key`.
   - `strength`: optional string, max 100.
   - Resolved `medicine_id` and `ingredient_id` form the composite primary key; duplicate pairs are invalid. Both FKs cascade on parent deletion.

4. **`medicine_brands.json` — `medicine_brands`**
   - `medicine_key`: required import reference to `medicines.external_key`.
   - `brand_name`: required string, max 200; indexed.
   - `manufacturer`: optional string, max 200.
   - `country`: optional string, max 2.
   - The resolved medicine FK is required, indexed, and cascades on parent deletion. `(medicine_id, brand_name)` is unique. `id` is generated.

5. **`foods.json` — `foods`**
   - `external_key`: import-only unique string.
   - `name`: required string, max 200; indexed.
   - `category`: required string, max 30; supported stored values: `everyday_meal`, `fruit`, `vegetable`, `beverage`, `dairy`, `snack`, `regional_dish`.
   - `description`: optional text.
   - `aliases`, `typical_ingredients`: string arrays, each defaults to `[]`.
   - `variation_notes`: optional text.
   - `is_active`: boolean, default `true`.

6. **`food_components.json` — `food_components`**
   - `external_key`: import-only unique string.
   - `name`: required string, max 200; unique.
   - `component_type`: required string, max 30; the model defines no enum/check constraint.
   - `description`: optional text.

7. **`food_component_links.json` — `food_component_links`**
   - `food_key`: required import reference to `foods.external_key`.
   - `component_key`: required import reference to `food_components.external_key`.
   - `status`: required string, max 30; the model defines no enum/check constraint.
   - `notes`: optional text.
   - `source_id`: optional integer FK to `sources.id`; `null` in the examples. The FK uses `ON DELETE SET NULL`.
   - Resolved food/component IDs form the composite primary key; duplicate pairs are invalid. Both parent FKs cascade on parent deletion.

8. **`sources.json` — `sources`**
   - `external_key`: import-only unique string.
   - `title`: required string, max 500.
   - `source_type`: required string, max 40; no enum/check constraint is defined by the model.
   - `publisher`: optional string, max 255.
   - `authors`: optional text.
   - `publication_year`: optional small integer.
   - `url`: optional string, max 1000.
   - `identifier`: optional string, max 255.
   - `citation`: optional text.

9. **`interactions.json` — `interactions`**
   - `external_key`: import-only unique string.
   - `medicine_key`, `ingredient_key`, `food_key`, `component_key`: optional import references to the respective entity files. At least one of medicine/ingredient and at least one of food/component must resolve to non-null integer FKs. Each FK cascades on parent deletion.
   - `classification`: required string, max 30. Though one model check lists `insufficient_data`, a second storage check excludes it. The only storable values are `known_interaction` and `potential_finding`.
   - `summary`: required text.
   - `mechanism`, `clinical_significance`, `precautions`: optional text.
   - `evidence_level`: required string, max 30; allowed values are `strong`, `moderate`, `limited`, `preliminary`.
   - `verification_status`: string, max 30; default `unverified`; allowed values are `unverified`, `under_review`, `verified`.
   - `reviewer_notes`: optional text.

10. **`interaction_sources.json` — `interaction_sources`**
    - `interaction_key`: required import reference to `interactions.external_key`.
    - `source_key`: required import reference to `sources.external_key`.
    - `note`: optional string, max 500.
    - Resolved interaction/source IDs form the composite primary key. Duplicate pairs are invalid. Interaction FK cascades on deletion; source FK uses `ON DELETE RESTRICT`.

## Relationships and import order

Resolve every relationship key exactly once. Entity external keys must be unique within their file. Recommended import order:

1. `medicines.json`, `active_ingredients.json`, `foods.json`, `food_components.json`, `sources.json` (independent parent rows; any order).
2. `medicine_ingredients.json`, `medicine_brands.json`, `food_component_links.json` (after their referenced entities; food component `source_id` can be resolved from `sources.external_key` by the importer if supplied as a staging key in a collected dataset).
3. `interactions.json` (after medicine, ingredient, food, and component rows).
4. `interaction_sources.json` (after interaction and source rows).

## JSON shape and validation

Example staging object (the keys shown as external references are not database columns):

```json
{
  "external_key": "EXAMPLE_ONLY_INTERACTION_A",
  "medicine_key": "EXAMPLE_ONLY_MEDICINE_A",
  "ingredient_key": null,
  "food_key": "EXAMPLE_ONLY_FOOD_A",
  "component_key": null,
  "classification": "potential_finding",
  "summary": "NONCLINICAL TEMPLATE PLACEHOLDER — not an interaction statement.",
  "mechanism": null,
  "clinical_significance": null,
  "precautions": null,
  "evidence_level": "preliminary",
  "verification_status": "unverified",
  "reviewer_notes": "EXAMPLE ONLY; replace before any production import."
}
```

All files use UTF-8 JSON arrays; arrays such as `aliases` and `typical_ingredients` contain strings. Use JSON booleans and `null` (not quoted strings) for boolean and absent nullable values. Required means the SQLAlchemy column is non-nullable, except that relationship key fields are the import-time representation of required FK columns. Defaults are `[]` for array fields, `true` for `is_active`, and `unverified` for `verification_status`; timestamps are generated by PostgreSQL. Apply all maximum string lengths and enum/check constraints above, resolve all references, and reject duplicate unique names/pairs. The models do not define general nonblank-string validation.

The backend additionally maps stored interaction classifications `known_interaction` and `potential_finding` to response categories, and only exposes adequately verified rules as reviewed evidence. These template rows are explicitly placeholders and must not be treated as evidence. No interaction prose or clinical facts are supplied here.

Check JSON syntax from this directory without database access:

```powershell
Get-ChildItem *.json | ForEach-Object {
  Get-Content -Raw $_.FullName | ConvertFrom-Json | Out-Null
  "valid: $($_.Name)"
}
```
