"""Non-clinical catalogue records used only by an explicitly enabled dev app."""

from app.domain import FoodRecord, MedicineRecord
from app.repositories.memory import InMemoryCatalogRepository


DEVELOPMENT_MEDICINES = (
    MedicineRecord(1001, "Warfarin", ("Warfarin",), brands=("Coumadin", "Jantoven")),
    MedicineRecord(1002, "Aspirin", ("Acetylsalicylic acid",), brands=("Ecosprin", "Disprin")),
    MedicineRecord(1003, "Metformin", ("Metformin",), brands=("Glucophage",)),
    MedicineRecord(1004, "Paracetamol", ("Paracetamol",), brands=("Crocin", "Dolo 650", "Calpol")),
    MedicineRecord(1005, "Ibuprofen", ("Ibuprofen",), brands=("Brufen", "Advil")),
    MedicineRecord(1006, "Atorvastatin", ("Atorvastatin",), brands=("Lipitor",)),
    MedicineRecord(1007, "Amlodipine", ("Amlodipine",), brands=("Norvasc",)),
    MedicineRecord(1008, "Omeprazole", ("Omeprazole",), brands=("Prilosec",)),
    MedicineRecord(1009, "Ciprofloxacin", ("Ciprofloxacin",), brands=("Cipro",)),
    MedicineRecord(1010, "Levothyroxine", ("Levothyroxine",), brands=("Synthroid",)),
    MedicineRecord(1011, "Metronidazole", ("Metronidazole",), brands=("Flagyl",)),
    MedicineRecord(1012, "Amoxicillin", ("Amoxicillin",), brands=("Amoxil",)),
    MedicineRecord(1013, "Cetirizine", ("Cetirizine",), brands=("Zyrtec",)),
    MedicineRecord(1014, "Pantoprazole", ("Pantoprazole",), brands=("Protonix",)),
    MedicineRecord(1015, "Doxycycline", ("Doxycycline",), brands=("Vibramycin",)),
)


def _food(
    identifier: int,
    name: str,
    category: str,
    *aliases: str,
) -> FoodRecord:
    return FoodRecord(
        id=identifier,
        name=name,
        category=category,  # type: ignore[arg-type]
        aliases=aliases,
        description="Development catalogue entry. Preparation and ingredients vary.",
    )


DEVELOPMENT_FOODS = (
    _food(2001, "Palak", "everyday-meals", "spinach", "saag"),
    _food(2002, "Dal", "everyday-meals", "daal", "lentil dish"),
    _food(2003, "Roti", "everyday-meals", "chapati", "phulka"),
    _food(2004, "Rice", "everyday-meals", "chawal"),
    _food(2005, "Khichdi", "everyday-meals", "khichri"),
    _food(2006, "Rajma", "everyday-meals", "kidney bean curry"),
    _food(2007, "Chole", "everyday-meals", "chana", "chickpea curry"),
    _food(2008, "Paneer", "everyday-meals", "Indian cottage cheese"),
    _food(2009, "Banana", "fruits", "kela"),
    _food(2010, "Apple", "fruits", "seb"),
    _food(2011, "Orange", "fruits", "santra"),
    _food(2012, "Grapes", "fruits", "angoor"),
    _food(2013, "Mango", "fruits", "aam"),
    _food(2014, "Pomegranate", "fruits", "anar"),
    _food(2015, "Spinach", "vegetables", "palak", "leaf spinach"),
    _food(2016, "Broccoli", "vegetables"),
    _food(2017, "Cabbage", "vegetables", "patta gobhi"),
    _food(2018, "Potato", "vegetables", "aloo"),
    _food(2019, "Tomato", "vegetables", "tamatar"),
    _food(2020, "Cauliflower", "vegetables", "gobi"),
    _food(2021, "Milk", "beverages"),
    _food(2022, "Tea", "beverages", "chai"),
    _food(2023, "Coffee", "beverages"),
    _food(2024, "Green tea", "beverages", "green chai"),
    _food(2025, "Buttermilk", "beverages", "chaas", "mattha"),
    _food(2026, "Curd", "dairy", "dahi"),
    _food(2027, "Yogurt", "dairy", "yoghurt"),
    _food(2028, "Cheese", "dairy"),
    _food(2029, "Almonds", "indian-snacks", "badam", "almond"),
    _food(2030, "Walnuts", "indian-snacks", "akhrot", "walnut"),
    _food(2031, "Peanuts", "indian-snacks", "groundnuts", "moongphali"),
)


def make_development_repository() -> InMemoryCatalogRepository:
    """Build an isolated dev catalogue with no interaction rules."""
    return InMemoryCatalogRepository(
        medicines=DEVELOPMENT_MEDICINES,
        foods=DEVELOPMENT_FOODS,
    )
