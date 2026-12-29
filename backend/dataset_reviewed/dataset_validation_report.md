# Dataset validation report

Validated reviewed copies in `backend/dataset_reviewed/` against the existing SQLAlchemy models and `dataset_templates/README.md`. All files parse as JSON. No database was accessed.

## Per-file results

| File | Rows | JSON | Fields, types, lengths and enum/category checks | Keys and relationship duplicates | Staging FK references |
|---|---:|---|---|---|---|
| `medicines.json` | 150 | PASS | PASS | External keys PASS | PASS |
| `active_ingredients.json` | 150 | PASS | PASS | External keys PASS | PASS |
| `foods.json` | 199 | PASS | PASS | External keys PASS | PASS |
| `food_components.json` | 147 | PASS | PASS | External keys PASS | PASS |
| `sources.json` | 25 | PASS | PASS | External keys PASS | PASS |
| `medicine_ingredients.json` | 150 | PASS | PASS | Duplicate pairs PASS | PASS |
| `medicine_brands.json` | 228 | PASS | PASS | Duplicate `(medicine_key, brand_name)` pairs PASS | PASS |
| `food_component_links.json` | 0 | PASS | No records to validate | Duplicate pairs PASS | N/A |
| `interactions.json` | 0 | PASS | No records to validate | External keys PASS | N/A |
| `interaction_sources.json` | 0 | PASS | No records to validate | Duplicate pairs PASS | N/A |

`unresolved_records.json` is a review report, not an import dataset. It intentionally retains excluded placeholder rows and unresolved source links as documentation.

## Cross-dataset checks

- Retained medicine-to-ingredient and medicine-to-brand keys resolve to retained entity external keys.
- Duplicate relationship pairs: none found.
- Unsupported retained food categories or interaction enum values: none found. The interaction and food-component-link import files are empty.
- Retained reviewed import copies contain no `EXAMPLE_ONLY_` keys or clearly illustrative placeholder values.
- Original food-component placeholder rows had null `source_id`; they were excluded with their mappings.
- Structural validation does not establish pharmaceutical equivalence, brand accuracy, source validity, or clinical evidence adequacy.

## Readiness

The reviewed files are structurally valid staging data. They are **not ready as a complete clinical dataset**: the dabigatran relationship remains unresolved, all 228 retained brand records remain unverified, there are no supported food-component mappings or approved interaction rows, and seven original interaction-source links have no corresponding interaction records. Do not interpret empty interaction data as evidence of safety.
