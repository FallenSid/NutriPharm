/**
 * Legacy demonstration examples — NOT a verified clinical database.
 * This file is intentionally not imported by the mock compatibility engine.
 * Do not use these records to classify or explain compatibility results.
 *
 * These records summarise widely discussed medicine–food topics in simplified form
 * so the prototype has something to show. References are placeholders (verified: false)
 * and must be replaced with checked citations before any real-world use.
 * One record may cover several medicines / foods; the service expands it per pair.
 */
import type { InteractionRecord } from "@/types";

const placeholderRef = (title: string, source: string) => ({ title, source, verified: false });

export const interactionRecords: InteractionRecord[] = [
  {
    id: "ix-warfarin-vitamin-k-veg",
    medicineIds: ["warfarin"],
    foodIds: ["spinach", "broccoli", "cabbage"],
    category: "known-interaction",
    evidenceLevel: "label",
    summary: "Vitamin K–rich vegetable can change how strongly warfarin works if intake varies.",
    mechanism:
      "These vegetables contain vitamin K. Warfarin works by reducing the activity of vitamin K–dependent clotting factors, so large or inconsistent changes in vitamin K intake can shift the blood-thinning effect (INR).",
    clinicalSignificance:
      "Well described in warfarin guidance. The concern is mainly sudden changes in how much is eaten, not necessarily avoiding the food altogether.",
    precautions: [
      "Keep the amount of vitamin K–rich foods fairly consistent from week to week.",
      "Tell your doctor or anticoagulation clinic before making big diet changes.",
      "Do not stop or adjust warfarin on your own.",
    ],
    references: [
      placeholderRef("Warfarin prescribing information — dietary vitamin K", "Drug label (placeholder, verify)"),
    ],
    dataStatus: "demonstration",
  },
  {
    id: "ix-warfarin-grapefruit",
    medicineIds: ["warfarin"],
    foodIds: ["grapefruit"],
    category: "potential-finding",
    evidenceLevel: "limited",
    summary: "Possible effect through liver enzymes; evidence is limited and inconsistent.",
    mechanism:
      "Grapefruit contains compounds that can inhibit certain drug-metabolising enzymes (mainly CYP3A4). Warfarin is cleared by several enzymes, so whether grapefruit meaningfully changes its effect is uncertain.",
    precautions: [
      "Mention regular grapefruit or grapefruit juice intake to your pharmacist or doctor.",
      "Keep intake consistent if you do consume it.",
    ],
    references: [placeholderRef("Grapefruit–drug interaction reviews", "Placeholder, verify")],
    dataStatus: "demonstration",
  },
  {
    id: "ix-warfarin-mango",
    medicineIds: ["warfarin"],
    foodIds: ["mango"],
    category: "potential-finding",
    evidenceLevel: "limited",
    summary: "Isolated reports of a raised INR with mango; mechanism unclear.",
    mechanism:
      "Isolated case-level reports have suggested mango may increase warfarin effect. The mechanism has not been clearly established and the evidence is weak.",
    precautions: [
      "Avoid sudden large changes in fruit intake while on warfarin.",
      "Report unusual bruising or bleeding to your doctor promptly.",
    ],
    references: [placeholderRef("Case-report literature on warfarin and mango", "Placeholder, verify")],
    dataStatus: "demonstration",
  },
  {
    id: "ix-warfarin-tea",
    medicineIds: ["warfarin"],
    foodIds: ["green-tea", "tea"],
    category: "potential-finding",
    evidenceLevel: "limited",
    summary: "Tea leaves (especially green tea) contain some vitamin K; large intakes may matter.",
    mechanism:
      "Green tea leaves contain vitamin K, and isolated reports link very large green-tea intake to a reduced warfarin effect. Ordinary brewed tea contains much less, and the evidence is limited.",
    precautions: [
      "Keep daily tea intake steady rather than varying it widely.",
      "Discuss unusually high intake with your doctor.",
    ],
    references: [placeholderRef("Case reports: green tea and warfarin", "Placeholder, verify")],
    dataStatus: "demonstration",
  },
  {
    id: "ix-atorvastatin-grapefruit",
    medicineIds: ["atorvastatin"],
    foodIds: ["grapefruit"],
    category: "known-interaction",
    evidenceLevel: "label",
    summary: "Grapefruit juice can raise atorvastatin levels, especially in large amounts.",
    mechanism:
      "Grapefruit contains compounds that inhibit the CYP3A4 enzyme in the gut, which can increase the amount of atorvastatin entering the blood and raise the chance of side effects such as muscle problems.",
    clinicalSignificance:
      "Drug labelling highlights this mainly for large quantities of grapefruit juice.",
    precautions: [
      "Avoid large amounts of grapefruit juice while taking atorvastatin.",
      "Report unexplained muscle pain or weakness to your doctor.",
    ],
    references: [placeholderRef("Atorvastatin prescribing information — grapefruit juice", "Drug label (placeholder, verify)")],
    dataStatus: "demonstration",
  },
  {
    id: "ix-atorvastatin-pomegranate",
    medicineIds: ["atorvastatin"],
    foodIds: ["pomegranate"],
    category: "potential-finding",
    evidenceLevel: "limited",
    summary: "Laboratory findings suggest possible enzyme effects; human evidence is limited.",
    mechanism:
      "Pomegranate juice has shown enzyme-inhibiting activity in laboratory settings. Whether this matters for statins in people eating normal amounts is not well established.",
    precautions: ["Ask your pharmacist if you drink pomegranate juice daily."],
    references: [placeholderRef("Pomegranate juice and CYP3A research", "Placeholder, verify")],
    dataStatus: "demonstration",
  },
  {
    id: "ix-amlodipine-grapefruit",
    medicineIds: ["amlodipine"],
    foodIds: ["grapefruit"],
    category: "potential-finding",
    evidenceLevel: "studies",
    summary: "Studies suggest at most a modest rise in amlodipine exposure; results vary.",
    mechanism:
      "Grapefruit can inhibit CYP3A4, which helps clear amlodipine. Studies report small and variable changes in drug levels.",
    precautions: [
      "Watch for dizziness, swelling or a very low blood pressure reading.",
      "Keep grapefruit intake consistent and discuss it with your pharmacist.",
    ],
    references: [placeholderRef("Amlodipine–grapefruit pharmacokinetic studies", "Placeholder, verify")],
    dataStatus: "demonstration",
  },
  {
    id: "ix-levothyroxine-coffee",
    medicineIds: ["levothyroxine"],
    foodIds: ["coffee"],
    category: "known-interaction",
    evidenceLevel: "studies",
    summary: "Coffee taken at the same time can reduce levothyroxine absorption.",
    mechanism:
      "Studies have found that drinking coffee together with, or soon after, levothyroxine can reduce how much of the dose is absorbed from the gut.",
    clinicalSignificance:
      "Can affect thyroid hormone control if timing is inconsistent. Usually managed by spacing doses from coffee.",
    precautions: [
      "Take levothyroxine with water, as directed by your doctor, usually on an empty stomach.",
      "Wait the time your doctor or pharmacist advises before coffee or breakfast.",
      "Keep timing consistent day to day.",
    ],
    references: [placeholderRef("Studies on coffee and levothyroxine absorption", "Placeholder, verify")],
    dataStatus: "demonstration",
  },
  {
    id: "ix-levothyroxine-dairy",
    medicineIds: ["levothyroxine"],
    foodIds: ["milk", "curd"],
    category: "potential-finding",
    evidenceLevel: "limited",
    summary: "Calcium-containing foods may reduce absorption if taken together.",
    mechanism:
      "Calcium can bind levothyroxine in the gut. This is well studied for calcium supplements; the effect of dairy foods is less well defined.",
    precautions: [
      "Separate levothyroxine from dairy as advised by your doctor or pharmacist.",
      "Do not change your dose without medical advice.",
    ],
    references: [placeholderRef("Calcium and levothyroxine absorption", "Placeholder, verify")],
    dataStatus: "demonstration",
  },
  {
    id: "ix-ciprofloxacin-milk-curd",
    medicineIds: ["ciprofloxacin"],
    foodIds: ["milk", "curd"],
    category: "known-interaction",
    evidenceLevel: "label",
    summary: "Dairy on its own can reduce ciprofloxacin absorption.",
    mechanism:
      "Calcium and other minerals in dairy can bind ciprofloxacin in the gut, lowering the amount absorbed and potentially making the antibiotic less effective.",
    clinicalSignificance:
      "Labelling advises against taking ciprofloxacin with dairy products alone; taking it as part of a mixed meal is treated differently.",
    precautions: [
      "Follow the spacing from dairy that your doctor or pharmacist recommends.",
      "Complete the full antibiotic course as prescribed.",
    ],
    references: [placeholderRef("Ciprofloxacin prescribing information — dairy products", "Drug label (placeholder, verify)")],
    dataStatus: "demonstration",
  },
  {
    id: "ix-ciprofloxacin-other-dairy",
    medicineIds: ["ciprofloxacin"],
    foodIds: ["paneer", "cheese"],
    category: "potential-finding",
    evidenceLevel: "limited",
    summary: "Calcium-rich dairy may reduce absorption; specific data for this food is limited.",
    mechanism:
      "By the same calcium-binding mechanism seen with milk and yogurt, other calcium-rich dairy foods might also reduce absorption, though they are less studied.",
    precautions: ["Ask your pharmacist how far apart to space dairy foods and your dose."],
    references: [placeholderRef("Fluoroquinolone–polyvalent cation interactions", "Placeholder, verify")],
    dataStatus: "demonstration",
  },
  {
    id: "ix-doxycycline-dairy",
    medicineIds: ["doxycycline"],
    foodIds: ["milk", "curd", "paneer", "cheese"],
    category: "potential-finding",
    evidenceLevel: "studies",
    summary: "Calcium may reduce doxycycline absorption, though less than with older tetracyclines.",
    mechanism:
      "Doxycycline can bind to calcium in the gut. Studies suggest the effect is smaller than for older tetracycline antibiotics, but it may still matter.",
    precautions: [
      "Follow your pharmacist's advice on timing relative to dairy.",
      "Take with a full glass of water and stay upright after dosing, as directed.",
    ],
    references: [placeholderRef("Doxycycline absorption and dairy studies", "Placeholder, verify")],
    dataStatus: "demonstration",
  },
  {
    id: "ix-raas-potassium",
    medicineIds: ["losartan", "ramipril"],
    foodIds: ["banana", "coconut-water"],
    category: "potential-finding",
    evidenceLevel: "limited",
    summary: "Potassium-rich foods may matter with medicines that raise potassium.",
    mechanism:
      "Losartan and ramipril can raise blood potassium. Labelling warns mainly about potassium supplements and salt substitutes; the effect of ordinary dietary potassium is less clearly defined.",
    clinicalSignificance:
      "More relevant for people with reduced kidney function or other potassium-raising factors. Not established for most healthy people eating normal portions.",
    precautions: [
      "Do not use potassium supplements or potassium salt substitutes unless your doctor agrees.",
      "Ask about periodic potassium checks if you have kidney problems.",
    ],
    references: [placeholderRef("ACE inhibitor / ARB labelling — hyperkalaemia", "Drug label (placeholder, verify)")],
    dataStatus: "demonstration",
  },
];
