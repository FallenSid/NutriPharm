/**
 * DEMONSTRATION DATA — representative sample of Indian foods (not the full catalogue).
 *
 * - Add more entries to the arrays below to grow towards 100–150 foods; no UI changes needed.
 * - Ingredient lists are "typical" only. Indian dishes vary by region and household,
 *   so `typicalIngredients` / `variations` are optional and omitted where unsure.
 * - `relevantCompounds` lists only well-established compounds, and only where relevant.
 * - Thumbnails are illustrative emoji. Set `image.url` to use real photos later.
 */
import type { Food, FoodCategoryId } from "@/types";

type Extras = Pick<Food, "aliases" | "typicalIngredients" | "variations" | "relevantCompounds">;

const make =
  (category: FoodCategoryId) =>
  (id: string, name: string, emoji: string, description: string, extras: Partial<Extras> = {}): Food => ({
    id,
    name,
    category,
    description,
    aliases: extras.aliases ?? [],
    typicalIngredients: extras.typicalIngredients,
    variations: extras.variations,
    relevantCompounds: extras.relevantCompounds,
    image: { emoji },
  });

const meal = make("everyday-meals");
const fruit = make("fruits");
const veg = make("vegetables");
const drink = make("beverages");
const dairy = make("dairy");
const snack = make("indian-snacks");
const regional = make("regional-dishes");

const everydayMeals: Food[] = [
  meal("dal", "Dal", "🍲", "Spiced lentil or pulse stew eaten with rice or roti.", {
    aliases: ["daal", "dhal", "lentils", "tadka dal"],
    typicalIngredients: ["Lentils or split pulses", "Turmeric", "Cumin", "Oil or ghee for tempering"],
    variations: ["Toor, moong, masoor and chana dal are all used", "Some versions add tamarind, tomato or cream"],
  }),
  meal("roti", "Roti", "🫓", "Unleavened flatbread, usually made from whole wheat flour.", {
    aliases: ["chapati", "phulka", "fulka"],
    typicalIngredients: ["Whole wheat flour (atta)", "Water"],
    variations: ["Can be made from millet, jowar or bajra flour", "May be brushed with ghee or oil"],
  }),
  meal("rice", "Rice", "🍚", "Plain steamed rice, a staple across India.", {
    aliases: ["chawal", "steamed rice", "bhaat"],
    variations: ["White, brown, parboiled and basmati varieties"],
  }),
  meal("khichdi", "Khichdi", "🥣", "Soft one-pot dish of rice and lentils.", {
    aliases: ["khichri"],
    typicalIngredients: ["Rice", "Moong dal or other lentils", "Turmeric"],
    variations: ["Vegetable, millet and masala versions exist"],
  }),
  meal("biryani", "Biryani", "🍛", "Layered spiced rice dish with vegetables, egg or meat.", {
    aliases: ["biriyani", "dum biryani"],
    variations: ["Hyderabadi, Lucknowi, Kolkata and Malabar styles differ widely", "Vegetable, chicken, mutton and egg versions"],
  }),
  meal("rajma", "Rajma", "🫘", "Kidney bean curry, commonly eaten with rice.", {
    aliases: ["rajma chawal", "kidney beans"],
    typicalIngredients: ["Kidney beans", "Onion", "Tomato", "Spices"],
  }),
  meal("chole", "Chole", "🫘", "Spiced chickpea curry.", {
    aliases: ["chana masala", "chhole", "chickpea curry"],
    typicalIngredients: ["Chickpeas", "Onion", "Tomato", "Spices"],
    variations: ["Some versions use tea leaves or amla for colour and tang"],
  }),
  meal("paratha", "Paratha", "🫓", "Layered or stuffed flatbread cooked with oil or ghee.", {
    aliases: ["parantha", "aloo paratha"],
    variations: ["Stuffed with potato, paneer, radish, methi and more"],
  }),
  meal("sambar", "Sambar", "🍲", "South Indian lentil and vegetable stew.", {
    aliases: ["sambhar"],
    typicalIngredients: ["Toor dal", "Mixed vegetables", "Tamarind", "Sambar powder"],
  }),
  meal("kadhi", "Kadhi", "🥣", "Yogurt-based curry thickened with gram flour.", {
    aliases: ["kadhi pakora"],
    typicalIngredients: ["Curd", "Gram flour (besan)", "Spices"],
    variations: ["Gujarati kadhi is sweeter; Punjabi kadhi often includes pakoras"],
  }),
  meal("dal-makhani", "Dal Makhani", "🍲", "Creamy slow-cooked black lentil dish.", {
    aliases: ["maa ki dal"],
    typicalIngredients: ["Whole black lentils", "Kidney beans", "Butter", "Cream"],
    variations: ["Richness varies greatly between homes and restaurants"],
  }),
  meal("palak-paneer", "Palak Paneer", "🥬", "Spinach gravy with paneer cubes.", {
    aliases: ["saag paneer"],
    typicalIngredients: ["Spinach", "Paneer", "Onion", "Spices"],
    variations: ["Cream, tomato or fenugreek leaves may be added"],
    relevantCompounds: ["Vitamin K (from spinach)"],
  }),
  meal("chicken-curry", "Chicken Curry", "🍗", "Chicken cooked in a spiced onion-tomato gravy.", {
    aliases: ["murgh curry"],
    variations: ["Recipes differ strongly by region and household"],
  }),
  meal("egg-curry", "Egg Curry", "🥚", "Boiled eggs in a spiced gravy.", {
    aliases: ["anda curry"],
  }),
  meal("aloo-gobi", "Aloo Gobi", "🥔", "Dry curry of potato and cauliflower.", {
    aliases: ["potato cauliflower sabzi"],
    typicalIngredients: ["Potato", "Cauliflower", "Turmeric", "Cumin"],
  }),
];

const fruits: Food[] = [
  fruit("mango", "Mango", "🥭", "Seasonal tropical fruit eaten ripe or raw.", { aliases: ["aam", "alphonso", "kesar"] }),
  fruit("banana", "Banana", "🍌", "Common everyday fruit.", { aliases: ["kela"], relevantCompounds: ["Potassium"] }),
  fruit("orange", "Orange", "🍊", "Sweet citrus fruit.", { aliases: ["santra", "narangi", "mosambi"] }),
  fruit("papaya", "Papaya", "🍈", "Soft orange-fleshed tropical fruit.", { aliases: ["papita"] }),
  fruit("apple", "Apple", "🍎", "Crisp temperate fruit.", { aliases: ["seb"] }),
  fruit("guava", "Guava", "🍐", "Firm fragrant fruit with edible seeds.", { aliases: ["amrud", "peru"] }),
  fruit("pomegranate", "Pomegranate", "🍒", "Fruit with juicy red seeds.", { aliases: ["anar"] }),
  fruit("grapefruit", "Grapefruit", "🍊", "Large tart citrus fruit, also drunk as juice.", {
    aliases: ["pomelo-type citrus", "grapefruit juice"],
    relevantCompounds: ["Furanocoumarins"],
  }),
  fruit("grapes", "Grapes", "🍇", "Sweet or tart grapes.", { aliases: ["angoor"] }),
  fruit("watermelon", "Watermelon", "🍉", "Water-rich summer fruit.", { aliases: ["tarbuz"] }),
  fruit("pineapple", "Pineapple", "🍍", "Sweet-tart tropical fruit.", { aliases: ["ananas"] }),
  fruit("chikoo", "Chikoo", "🟤", "Sweet brown fruit.", { aliases: ["sapota", "sapodilla"] }),
  fruit("amla", "Amla", "🫒", "Tart green fruit eaten fresh, pickled or as juice.", { aliases: ["indian gooseberry"] }),
  fruit("jamun", "Jamun", "🫐", "Dark purple seasonal fruit.", { aliases: ["java plum", "black plum"] }),
];

const vegetables: Food[] = [
  veg("spinach", "Spinach", "🥬", "Leafy green used in curries, parathas and dals.", {
    aliases: ["palak"],
    relevantCompounds: ["Vitamin K"],
  }),
  veg("potato", "Potato", "🥔", "Starchy root vegetable used across cuisines.", { aliases: ["aloo", "batata"], relevantCompounds: ["Potassium"] }),
  veg("tomato", "Tomato", "🍅", "Common base for curries and chutneys.", { aliases: ["tamatar"] }),
  veg("broccoli", "Broccoli", "🥦", "Green florets eaten cooked or raw.", { relevantCompounds: ["Vitamin K"] }),
  veg("cabbage", "Cabbage", "🥬", "Leafy vegetable used in sabzi and stir-fries.", { aliases: ["patta gobi", "band gobi"], relevantCompounds: ["Vitamin K"] }),
  veg("cauliflower", "Cauliflower", "🥦", "White florets used in sabzi and parathas.", { aliases: ["gobi", "phool gobi"] }),
  veg("carrot", "Carrot", "🥕", "Sweet root vegetable.", { aliases: ["gajar"] }),
  veg("bhindi", "Okra", "🥒", "Green pods cooked as a dry sabzi.", { aliases: ["bhindi", "lady finger", "ladies finger"] }),
  veg("brinjal", "Brinjal", "🍆", "Aubergine used in bharta, sambar and more.", { aliases: ["baingan", "eggplant", "aubergine"] }),
  veg("bottle-gourd", "Bottle Gourd", "🥒", "Mild gourd used in curries and kofta.", { aliases: ["lauki", "doodhi", "ghiya"] }),
  veg("bitter-gourd", "Bitter Gourd", "🥒", "Bitter vegetable cooked with spices.", { aliases: ["karela", "karela"] }),
  veg("peas", "Green Peas", "🫛", "Fresh or frozen peas.", { aliases: ["matar", "mutter"] }),
  veg("onion", "Onion", "🧅", "Foundation of most Indian gravies.", { aliases: ["pyaaz", "kanda"] }),
  veg("methi", "Fenugreek Leaves", "🌿", "Slightly bitter leafy herb used fresh or dried.", { aliases: ["methi", "kasuri methi"] }),
  veg("cucumber", "Cucumber", "🥒", "Cooling salad vegetable.", { aliases: ["kheera"] }),
];

const beverages: Food[] = [
  drink("tea", "Tea", "🍵", "Milk tea or black tea, widely consumed daily.", {
    aliases: ["chai", "masala chai", "black tea"],
    variations: ["Often brewed with milk, sugar, ginger or cardamom"],
    relevantCompounds: ["Caffeine"],
  }),
  drink("green-tea", "Green Tea", "🍵", "Lightly processed tea, usually without milk.", {
    aliases: ["kahwa"],
    relevantCompounds: ["Caffeine"],
  }),
  drink("coffee", "Coffee", "☕", "Filter coffee or instant coffee.", {
    aliases: ["filter coffee", "kaapi"],
    relevantCompounds: ["Caffeine"],
  }),
  drink("lassi", "Lassi", "🥛", "Chilled yogurt drink, sweet or salted.", { aliases: ["sweet lassi", "salted lassi"] }),
  drink("coconut-water", "Coconut Water", "🥥", "Clear liquid from tender coconuts.", {
    aliases: ["nariyal pani", "tender coconut"],
    relevantCompounds: ["Potassium"],
  }),
  drink("buttermilk", "Buttermilk", "🥛", "Thin spiced yogurt drink.", { aliases: ["chaas", "chaach", "mattha", "moru"] }),
  drink("lemon-water", "Lemon Water", "🍋", "Water with lemon juice, salted or sweetened.", { aliases: ["nimbu pani", "shikanji"] }),
  drink("sugarcane-juice", "Sugarcane Juice", "🥤", "Freshly pressed cane juice.", { aliases: ["ganne ka ras"] }),
  drink("jaljeera", "Jaljeera", "🥤", "Tangy spiced cumin drink.", { aliases: ["jal jeera"] }),
  drink("aam-panna", "Aam Panna", "🥭", "Raw mango summer cooler.", { aliases: ["kairi panha"] }),
];

const dairyFoods: Food[] = [
  dairy("milk", "Milk", "🥛", "Cow or buffalo milk, drunk plain or in tea and coffee.", {
    aliases: ["doodh", "cow milk", "buffalo milk"],
    relevantCompounds: ["Calcium"],
  }),
  dairy("curd", "Curd", "🥣", "Set yogurt eaten with meals.", { aliases: ["dahi", "yogurt", "yoghurt"], relevantCompounds: ["Calcium"] }),
  dairy("paneer", "Paneer", "🧀", "Fresh Indian cottage cheese.", { aliases: ["cottage cheese"], relevantCompounds: ["Calcium"] }),
  dairy("cheese", "Cheese", "🧀", "Processed or aged cheese.", { aliases: ["processed cheese", "cheddar"], relevantCompounds: ["Calcium"] }),
  dairy("butter", "Butter", "🧈", "Table or cooking butter.", { aliases: ["makhan"] }),
  dairy("ghee", "Ghee", "🫙", "Clarified butter used for cooking and tempering.", { aliases: ["clarified butter"] }),
  dairy("raita", "Raita", "🥣", "Curd mixed with vegetables or spices.", {
    aliases: ["boondi raita", "cucumber raita"],
    typicalIngredients: ["Curd"],
    variations: ["Mixed-in ingredients vary: cucumber, onion, boondi, pineapple and others"],
  }),
];

const indianSnacks: Food[] = [
  snack("samosa", "Samosa", "🥟", "Fried pastry with a spiced filling.", {
    aliases: ["aloo samosa"],
    variations: ["Potato-and-pea is common; other fillings exist"],
  }),
  snack("dhokla", "Dhokla", "🟨", "Steamed savoury cake of fermented batter.", {
    aliases: ["khaman"],
    variations: ["Made from gram flour or rice-and-lentil batter depending on type"],
  }),
  snack("poha", "Poha", "🍚", "Flattened rice cooked with spices.", {
    aliases: ["pohe", "aval"],
    typicalIngredients: ["Flattened rice", "Onion", "Turmeric", "Peanuts or curry leaves (varies)"],
  }),
  snack("chaat", "Chaat", "🥗", "Tangy street snack assembled with chutneys and toppings.", {
    aliases: ["papdi chaat", "aloo chaat", "sev puri"],
    variations: ["Composition varies widely by city and vendor"],
  }),
  snack("pakora", "Pakora", "🧆", "Vegetables or paneer dipped in gram-flour batter and fried.", { aliases: ["bhajiya", "bhajji", "pakoda"] }),
  snack("idli", "Idli", "⚪", "Steamed rice-and-lentil cakes.", {
    aliases: ["idly"],
    typicalIngredients: ["Rice", "Urad dal"],
    variations: ["Rava idli uses semolina instead"],
  }),
  snack("vada-pav", "Vada Pav", "🍔", "Fried potato fritter in a bread roll.", { aliases: ["wada pav"] }),
  snack("kachori", "Kachori", "🥟", "Deep-fried pastry with a spiced filling.", { aliases: ["pyaaz kachori", "dal kachori"] }),
  snack("upma", "Upma", "🥣", "Savoury semolina porridge.", { aliases: ["uppittu", "rava upma"] }),
  snack("bhel-puri", "Bhel Puri", "🥗", "Puffed rice tossed with chutneys and vegetables.", { aliases: ["bhel"] }),
  snack("pav-bhaji", "Pav Bhaji", "🍞", "Mashed vegetable curry served with bread rolls.", { aliases: ["bhaji pav"] }),
];

const regionalDishes: Food[] = [
  regional("dosa", "Dosa", "🥞", "Crisp fermented rice-and-lentil crepe.", {
    aliases: ["dosai", "masala dosa", "plain dosa"],
    typicalIngredients: ["Rice", "Urad dal"],
    variations: ["Rava, ragi and neer dosa differ in batter", "Masala dosa includes a potato filling"],
  }),
  regional("uttapam", "Uttapam", "🥞", "Thick savoury pancake with toppings.", { aliases: ["uthappam", "oothappam"] }),
  regional("litti-chokha", "Litti Chokha", "🥙", "Bihari roasted wheat balls served with mashed vegetables.", {
    aliases: ["litti", "chokha"],
    variations: ["Litti is commonly stuffed with roasted gram flour (sattu); chokha is often mashed brinjal, potato or tomato"],
  }),
  regional("appam", "Appam", "🥞", "Lacy fermented rice pancake from Kerala and Tamil Nadu.", { aliases: ["hoppers", "palappam"] }),
  regional("puttu", "Puttu", "🍚", "Steamed cylinders of rice flour and coconut.", { aliases: ["puttu kadala"] }),
  regional("thepla", "Thepla", "🫓", "Gujarati spiced flatbread, often with fenugreek.", {
    aliases: ["methi thepla"],
    variations: ["Ingredients and flours vary between households"],
  }),
  regional("sarson-saag", "Sarson da Saag", "🥬", "Punjabi mustard greens dish, eaten with makki roti.", {
    aliases: ["sarson ka saag", "saag", "makki di roti"],
    variations: ["Often includes other greens such as spinach or bathua; recipes vary"],
  }),
  regional("pongal", "Pongal", "🥣", "South Indian rice and moong dal dish.", {
    aliases: ["ven pongal", "khara pongal"],
    variations: ["Sweet (sakkarai) and savoury versions"],
  }),
  regional("dal-baati", "Dal Baati", "🥙", "Rajasthani baked wheat balls served with dal.", { aliases: ["dal baati churma"] }),
  regional("misal-pav", "Misal Pav", "🍛", "Maharashtrian spicy sprouted-bean curry with bread.", { aliases: ["misal"] }),
  regional("bisi-bele-bath", "Bisi Bele Bath", "🍲", "Karnataka rice, lentil and vegetable dish.", { aliases: ["bisibelebath"] }),
  regional("rasam", "Rasam", "🍵", "Thin peppery South Indian soup.", {
    aliases: ["saaru", "chaaru"],
    variations: ["Tamarind or tomato based; spice mixes vary"],
  }),
  regional("undhiyu", "Undhiyu", "🥘", "Gujarati mixed vegetable winter dish.", { aliases: ["undhiyo"] }),
];

export const foods: Food[] = [
  ...everydayMeals,
  ...fruits,
  ...vegetables,
  ...beverages,
  ...dairyFoods,
  ...indianSnacks,
  ...regionalDishes,
];
