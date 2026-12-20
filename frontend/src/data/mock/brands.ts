/**
 * DEMONSTRATION DATA — sample brand → generic mapping (single-ingredient products only).
 * Must be verified against a licensed Indian drug database before real use.
 */
import type { Brand } from "@/types";

const b = (name: string, medicineId: string): Brand => ({
  id: `${medicineId}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
  name,
  medicineId,
});

export const brands: Brand[] = [
  b("Warf", "warfarin"),
  b("Coumadin", "warfarin"),
  b("Ecosprin", "aspirin"),
  b("Disprin", "aspirin"),
  b("Loprin", "aspirin"),
  b("Plavix", "clopidogrel"),
  b("Clopilet", "clopidogrel"),
  b("Crocin", "paracetamol"),
  b("Dolo 650", "paracetamol"),
  b("Calpol", "paracetamol"),
  b("Brufen", "ibuprofen"),
  b("Voveran", "diclofenac"),
  b("Voltaren", "diclofenac"),
  b("Glycomet", "metformin"),
  b("Glucophage", "metformin"),
  b("Atorva", "atorvastatin"),
  b("Lipitor", "atorvastatin"),
  b("Storvas", "atorvastatin"),
  b("Amlong", "amlodipine"),
  b("Norvasc", "amlodipine"),
  b("Losar", "losartan"),
  b("Cozaar", "losartan"),
  b("Cardace", "ramipril"),
  b("Aten", "atenolol"),
  b("Tenormin", "atenolol"),
  b("Thyronorm", "levothyroxine"),
  b("Eltroxin", "levothyroxine"),
  b("Thyrox", "levothyroxine"),
  b("Ciplox", "ciprofloxacin"),
  b("Cifran", "ciprofloxacin"),
  b("Doxt-SL", "doxycycline"),
  b("Mox", "amoxicillin"),
  b("Novamox", "amoxicillin"),
  b("Azithral", "azithromycin"),
  b("Zithromax", "azithromycin"),
  b("Omez", "omeprazole"),
  b("Ocid", "omeprazole"),
  b("Pan", "pantoprazole"),
  b("Pantocid", "pantoprazole"),
  b("Cetzine", "cetirizine"),
  b("Okacet", "cetirizine"),
  b("Zyrtec", "cetirizine"),
];
