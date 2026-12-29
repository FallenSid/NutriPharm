# Dataset reconciliation report

## Scope and preservation

Original files in `backend/dataset_templates/` were not changed. Reviewed copies are in `backend/dataset_reviewed/`. External keys were preserved for retained rows. No database was accessed, no clinical record was created, and no schema or application code was changed.

## Placeholder exclusions

Rows with `EXAMPLE_ONLY_` identifiers or clearly illustrative values were excluded from reviewed copies and retained under `excluded_examples` in `unresolved_records.json`. This removed 3 example medicine-ingredient links, 3 example medicine-brand records, all 3 food-component link placeholders, both example interaction rows, and the 2 example interaction-source links. Example entity rows were removed from their entity copies where present. Other catalogue rows were retained; source catalogue entries are metadata only and do not count as clinical evidence.

## Naming-pair review

| Pair | Assessment | Action |
|---|---|---|
| Dabigatran / dabigatran etexilate | **UNRESOLVED relationship.** PubChem describes dabigatran etexilate as a prodrug converted to dabigatran. They are related but distinct substances, so this is not a simple synonym pair. | Retained original records and keys; flagged the medicine-to-ingredient relationship for human review. No merge or correction. |
| Human regular insulin / insulin human | **Equivalent naming for the retained ingredient identity, with formulation distinction.** DailyMed identifies HUMULIN R as insulin human; PubChem also describes human insulin as regular insulin. ?Regular? denotes the product/action form and is not an instruction to merge products. | Retained records and keys; no rename. |
| Dicyclomine / dicycloverine | **Equivalent names.** PubChem lists dicycloverine as a synonym of dicyclomine. | Retained existing ingredient key and alias; no merge. |
| Cholecalciferol / colecalciferol | **Equivalent names/spelling convention.** PubChem lists colecalciferol as an INN synonym for the Vitamin D3/cholecalciferol identity. | Retained existing ingredient key and alias; no merge. |

References checked: [PubChem dabigatran etexilate](https://pubchem.ncbi.nlm.nih.gov/compound/Dabigatran-Etexilate), [PubChem dabigatran](https://pubchem.ncbi.nlm.nih.gov/compound/216210), [DailyMed HUMULIN R](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=b519bd83-038c-4ec5-a231-a51ec5cc291f), [PubChem dicyclomine/dicycloverine](https://pubchem.ncbi.nlm.nih.gov/compound/Dicycloverine), [PubChem Vitamin D3](https://pubchem.ncbi.nlm.nih.gov/compound/Vitamin_D3).

## Medicine brands

All 228 non-example brand records were retained with their medicine external keys intact. Each references an existing reviewed medicine key and no `(medicine_key, brand_name)` duplicate was found. Brand identity, manufacturer, and country have not been independently verified here; all 228 are listed as **UNRESOLVED** in `unresolved_records.json`. Null manufacturer values remain null; none were filled in.

## Food-component mappings

The original three rows were placeholders. The reviewed `food_component_links.json` is an empty JSON array. No mapping was inferred from food descriptions or ingredient text. Additional factually supported mapping data and its sources are required.

## Interactions and source links

The reviewed `interactions.json` is empty. The two original example records are excluded from clinical import scope. No interaction was approved or inferred. The reviewed `interaction_sources.json` is also empty because its two examples were placeholders and the remaining seven source links reference four interaction keys absent from the interaction dataset. All seven orphan link records are preserved verbatim in `unresolved_records.json`; no missing interactions were generated.

## Validation and readiness

`dataset_validation_report.md` records JSON, field/type, length, enum/category, external-key, duplicate relationship, placeholder, and staging-FK checks on reviewed copies. All reviewed files parse as JSON; the cleaned staging references and duplicate relationship checks pass. The validation is structural only.

**Status: not ready for importer development as a complete reviewed dataset.** The files are useful as cleaned staging copies, but an importer should wait for human resolution of the dabigatran relationship and brand verification policy/data. The clinical interactions and food-component mappings are empty, and seven orphan source links remain unresolved. Importer development must not treat the catalogue or source rows as clinical evidence.
