/**
 * DEMONSTRATION DATA — representative sample only, not a verified drug database.
 * Brand names live in ./brands.ts and are merged by the mock service.
 */
import type { Medicine } from "@/types";

type MedicineSeed = Omit<Medicine, "brands">;

export const medicineSeeds: MedicineSeed[] = [
  { id: "warfarin", genericName: "Warfarin", activeIngredients: ["Warfarin sodium"], drugClass: "Anticoagulant" },
  { id: "aspirin", genericName: "Aspirin", activeIngredients: ["Acetylsalicylic acid"], drugClass: "Antiplatelet / NSAID" },
  { id: "clopidogrel", genericName: "Clopidogrel", activeIngredients: ["Clopidogrel bisulfate"], drugClass: "Antiplatelet" },
  { id: "paracetamol", genericName: "Paracetamol", activeIngredients: ["Paracetamol (acetaminophen)"], drugClass: "Analgesic / antipyretic" },
  { id: "ibuprofen", genericName: "Ibuprofen", activeIngredients: ["Ibuprofen"], drugClass: "NSAID" },
  { id: "diclofenac", genericName: "Diclofenac", activeIngredients: ["Diclofenac sodium / potassium"], drugClass: "NSAID" },
  { id: "metformin", genericName: "Metformin", activeIngredients: ["Metformin hydrochloride"], drugClass: "Antidiabetic (biguanide)" },
  { id: "atorvastatin", genericName: "Atorvastatin", activeIngredients: ["Atorvastatin calcium"], drugClass: "Statin" },
  { id: "amlodipine", genericName: "Amlodipine", activeIngredients: ["Amlodipine besylate"], drugClass: "Calcium channel blocker" },
  { id: "losartan", genericName: "Losartan", activeIngredients: ["Losartan potassium"], drugClass: "Angiotensin receptor blocker" },
  { id: "ramipril", genericName: "Ramipril", activeIngredients: ["Ramipril"], drugClass: "ACE inhibitor" },
  { id: "atenolol", genericName: "Atenolol", activeIngredients: ["Atenolol"], drugClass: "Beta blocker" },
  { id: "levothyroxine", genericName: "Levothyroxine", activeIngredients: ["Levothyroxine sodium"], drugClass: "Thyroid hormone" },
  { id: "ciprofloxacin", genericName: "Ciprofloxacin", activeIngredients: ["Ciprofloxacin hydrochloride"], drugClass: "Fluoroquinolone antibiotic" },
  { id: "doxycycline", genericName: "Doxycycline", activeIngredients: ["Doxycycline hyclate"], drugClass: "Tetracycline antibiotic" },
  { id: "amoxicillin", genericName: "Amoxicillin", activeIngredients: ["Amoxicillin trihydrate"], drugClass: "Penicillin antibiotic" },
  { id: "azithromycin", genericName: "Azithromycin", activeIngredients: ["Azithromycin dihydrate"], drugClass: "Macrolide antibiotic" },
  { id: "omeprazole", genericName: "Omeprazole", activeIngredients: ["Omeprazole"], drugClass: "Proton pump inhibitor" },
  { id: "pantoprazole", genericName: "Pantoprazole", activeIngredients: ["Pantoprazole sodium"], drugClass: "Proton pump inhibitor" },
  { id: "cetirizine", genericName: "Cetirizine", activeIngredients: ["Cetirizine hydrochloride"], drugClass: "Antihistamine" },
];
