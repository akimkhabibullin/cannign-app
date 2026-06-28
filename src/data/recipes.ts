export type RecipeCategory =
  | "Varenie"
  | "Pickles"
  | "Ferments"
  | "Compotes"
  | "Sauces"
  | "Winter Salads"
  | "Mushrooms";

export type Ingredient = {
  name: string;
  amount: number;
  unit: string;
};

export type Recipe = {
  id: string;
  title: string;
  category: RecipeCategory;
  description: string;
  prepTime: number;
  cookTime: number;
  difficulty: "Easy" | "Medium" | "Hard";
  yield: string;
  isPremium: boolean;
  heroColor: string;
  ingredients: Ingredient[];
  steps: string[];
  tips: string[];
  originStory: string;
};

export const recipes: Recipe[] = [
  {
    id: "strawberry-varenie",
    title: "Classic Strawberry Varenie",
    category: "Varenie",
    description: "Whole berries suspended in a glossy syrup, cooked slowly over two rests.",
    prepTime: 35,
    cookTime: 45,
    difficulty: "Easy",
    yield: "4 half-pint jars",
    isPremium: false,
    heroColor: "#B63D4A",
    ingredients: [
      { name: "Strawberries", amount: 1000, unit: "g" },
      { name: "Sugar", amount: 850, unit: "g" },
      { name: "Lemon juice", amount: 2, unit: "tbsp" }
    ],
    steps: [
      "Hull the berries and keep the small ones whole.",
      "Layer berries with sugar in a wide pot and rest for 4 hours.",
      "Bring to a gentle simmer and cook for 8 minutes.",
      "Cool completely, then simmer again for 12 minutes.",
      "Add lemon juice and skim the foam.",
      "Ladle into sterilized jars and seal while hot."
    ],
    tips: ["Use dry berries for a clearer syrup.", "Resting protects the berry shape."],
    originStory: "My grandmother in Vladimir region made this every June when berries were small and fragrant."
  },
  {
    id: "pickled-cucumbers",
    title: "Crisp Pickled Cucumbers",
    category: "Pickles",
    description: "Garlic, dill, black currant leaves, and a bright vinegar brine.",
    prepTime: 40,
    cookTime: 15,
    difficulty: "Medium",
    yield: "3 quart jars",
    isPremium: false,
    heroColor: "#2F7D58",
    ingredients: [
      { name: "Small cucumbers", amount: 1800, unit: "g" },
      { name: "Water", amount: 1500, unit: "ml" },
      { name: "Vinegar 9%", amount: 180, unit: "ml" },
      { name: "Salt", amount: 3, unit: "tbsp" },
      { name: "Sugar", amount: 2, unit: "tbsp" },
      { name: "Garlic cloves", amount: 9, unit: "pcs" }
    ],
    steps: [
      "Soak cucumbers in cold water for 3 hours.",
      "Pack jars with dill, garlic, leaves, and cucumbers.",
      "Pour boiling water over the jars and rest for 12 minutes.",
      "Drain into a pot and add salt and sugar.",
      "Boil, add vinegar, and pour the brine back into jars.",
      "Seal, invert, and cool under a towel."
    ],
    tips: ["Trim only the blossom end.", "A grape or currant leaf helps the crunch."],
    originStory: "This is the table pickle my aunt served beside potatoes and herring."
  },
  {
    id: "kvashenaya-kapusta",
    title: "Kvashenaya Kapusta",
    category: "Ferments",
    description: "Lacto-fermented cabbage with carrot, bay, and peppercorns.",
    prepTime: 30,
    cookTime: 0,
    difficulty: "Easy",
    yield: "2 liter crock",
    isPremium: false,
    heroColor: "#D8B84F",
    ingredients: [
      { name: "Green cabbage", amount: 2000, unit: "g" },
      { name: "Carrots", amount: 200, unit: "g" },
      { name: "Salt", amount: 40, unit: "g" },
      { name: "Bay leaves", amount: 3, unit: "pcs" },
      { name: "Black peppercorns", amount: 10, unit: "pcs" }
    ],
    steps: [
      "Shred cabbage and grate carrots.",
      "Massage with salt until juicy.",
      "Pack tightly into a crock with bay and pepper.",
      "Weigh down so the cabbage stays under brine.",
      "Ferment at room temperature for 3 to 5 days.",
      "Pierce daily, then refrigerate when pleasantly sour."
    ],
    tips: ["Keep everything submerged.", "Taste daily after day three."],
    originStory: "Every autumn kitchen had a bucket of this quietly bubbling in the corner."
  },
  {
    id: "pickled-tomatoes",
    title: "Pickled Tomatoes",
    category: "Pickles",
    description: "Sweet-sour tomatoes with parsley, garlic, and fragrant dill seed.",
    prepTime: 30,
    cookTime: 20,
    difficulty: "Easy",
    yield: "3 quart jars",
    isPremium: false,
    heroColor: "#C84832",
    ingredients: [
      { name: "Small tomatoes", amount: 1800, unit: "g" },
      { name: "Water", amount: 1600, unit: "ml" },
      { name: "Sugar", amount: 4, unit: "tbsp" },
      { name: "Salt", amount: 2, unit: "tbsp" },
      { name: "Vinegar 9%", amount: 150, unit: "ml" },
      { name: "Garlic cloves", amount: 6, unit: "pcs" }
    ],
    steps: [
      "Prick each tomato near the stem.",
      "Pack jars with herbs, garlic, and tomatoes.",
      "Cover with boiling water for 10 minutes.",
      "Drain and boil with salt and sugar.",
      "Add vinegar to the brine.",
      "Fill jars, seal, and cool upside down."
    ],
    tips: ["Firm plum tomatoes hold best.", "Pricking keeps skins from splitting."],
    originStory: "A pantry classic from late August, when tomatoes arrive faster than anyone can eat them."
  },
  {
    id: "apple-compote",
    title: "Apple Compote",
    category: "Compotes",
    description: "Clear apple syrup with cinnamon, made for winter glasses and desserts.",
    prepTime: 25,
    cookTime: 20,
    difficulty: "Easy",
    yield: "2 quart jars",
    isPremium: false,
    heroColor: "#D99E3B",
    ingredients: [
      { name: "Apples", amount: 1200, unit: "g" },
      { name: "Water", amount: 1800, unit: "ml" },
      { name: "Sugar", amount: 300, unit: "g" },
      { name: "Cinnamon sticks", amount: 2, unit: "pcs" }
    ],
    steps: [
      "Core apples and cut into wedges.",
      "Pack into sterilized jars with cinnamon.",
      "Boil water and sugar into a clear syrup.",
      "Pour syrup over apples and rest 10 minutes.",
      "Drain, reboil, and pour again.",
      "Seal and cool slowly."
    ],
    tips: ["Use tart apples for balance.", "Serve chilled with the fruit in the glass."],
    originStory: "This compote was the gentle winter drink poured for children after sledding."
  },
  {
    id: "adjika",
    title: "Adjika Pepper Sauce",
    category: "Sauces",
    description: "A punchy tomato-pepper sauce for meats, potatoes, and soups.",
    prepTime: 35,
    cookTime: 60,
    difficulty: "Medium",
    yield: "5 half-pint jars",
    isPremium: false,
    heroColor: "#B23A2F",
    ingredients: [
      { name: "Tomatoes", amount: 1500, unit: "g" },
      { name: "Red peppers", amount: 700, unit: "g" },
      { name: "Hot peppers", amount: 3, unit: "pcs" },
      { name: "Garlic", amount: 80, unit: "g" },
      { name: "Salt", amount: 2, unit: "tbsp" },
      { name: "Vinegar 9%", amount: 90, unit: "ml" }
    ],
    steps: [
      "Grind tomatoes and peppers.",
      "Simmer the mixture for 40 minutes.",
      "Add minced garlic and salt.",
      "Cook until glossy and slightly thick.",
      "Stir in vinegar.",
      "Jar hot and seal immediately."
    ],
    tips: ["Wear gloves for hot peppers.", "Cook wider and slower for deeper flavor."],
    originStory: "This became a family favorite because one spoon wakes up the whole table."
  },
  {
    id: "lecho",
    title: "Pepper Lecho",
    category: "Winter Salads",
    description: "Sweet peppers in tomato sauce, ready for toast, eggs, or buckwheat.",
    prepTime: 30,
    cookTime: 45,
    difficulty: "Easy",
    yield: "4 pint jars",
    isPremium: false,
    heroColor: "#D96732",
    ingredients: [
      { name: "Bell peppers", amount: 1500, unit: "g" },
      { name: "Tomato puree", amount: 1000, unit: "ml" },
      { name: "Sugar", amount: 120, unit: "g" },
      { name: "Salt", amount: 1.5, unit: "tbsp" },
      { name: "Sunflower oil", amount: 120, unit: "ml" },
      { name: "Vinegar 9%", amount: 80, unit: "ml" }
    ],
    steps: [
      "Slice peppers into broad strips.",
      "Bring tomato puree, oil, sugar, and salt to a simmer.",
      "Add peppers and cook until flexible.",
      "Stir gently so pieces stay intact.",
      "Add vinegar in the final minutes.",
      "Pack into jars with sauce and seal."
    ],
    tips: ["Mix red and yellow peppers for color.", "Do not overcook the peppers."],
    originStory: "A Soviet-era pantry favorite that still disappears first."
  },
  {
    id: "black-currant-varenie",
    title: "Black Currant Varenie",
    category: "Varenie",
    description: "Deep purple spoon preserves with a bright tart finish.",
    prepTime: 20,
    cookTime: 25,
    difficulty: "Easy",
    yield: "3 half-pint jars",
    isPremium: false,
    heroColor: "#55334E",
    ingredients: [
      { name: "Black currants", amount: 900, unit: "g" },
      { name: "Sugar", amount: 900, unit: "g" },
      { name: "Water", amount: 120, unit: "ml" }
    ],
    steps: [
      "Pick over currants and rinse quickly.",
      "Boil water and sugar into a syrup.",
      "Add berries and simmer for 7 minutes.",
      "Cool for 20 minutes.",
      "Simmer again until thick and shiny.",
      "Jar while hot."
    ],
    tips: ["Currants set quickly because they are high in pectin.", "Do not crush if you want whole berries."],
    originStory: "Black currant jars were saved for tea and sore throats alike."
  },
  {
    id: "solenye-griby",
    title: "Salted Mushrooms",
    category: "Mushrooms",
    description: "Forest mushrooms layered with salt, dill, and garlic.",
    prepTime: 50,
    cookTime: 20,
    difficulty: "Hard",
    yield: "2 pint jars",
    isPremium: true,
    heroColor: "#8E6C4A",
    ingredients: [
      { name: "Prepared wild mushrooms", amount: 1200, unit: "g" },
      { name: "Salt", amount: 55, unit: "g" },
      { name: "Dill stems", amount: 6, unit: "pcs" },
      { name: "Garlic cloves", amount: 5, unit: "pcs" }
    ],
    steps: [
      "Use only confidently identified edible mushrooms.",
      "Clean, soak as needed, and boil according to type.",
      "Cool completely.",
      "Layer mushrooms with salt, dill, and garlic.",
      "Weight down under brine.",
      "Chill and mature for 7 days before tasting."
    ],
    tips: ["Food safety matters most with mushrooms.", "When unsure, do not preserve wild mushrooms."],
    originStory: "In mushroom season, families compared jars the way gardeners compare tomatoes."
  },
  {
    id: "khren",
    title: "Khren Horseradish Sauce",
    category: "Sauces",
    description: "Fresh horseradish and tomato relish with a clean, sharp bite.",
    prepTime: 30,
    cookTime: 0,
    difficulty: "Medium",
    yield: "3 half-pint jars",
    isPremium: true,
    heroColor: "#B8483B",
    ingredients: [
      { name: "Tomatoes", amount: 1000, unit: "g" },
      { name: "Horseradish root", amount: 180, unit: "g" },
      { name: "Garlic", amount: 60, unit: "g" },
      { name: "Salt", amount: 1, unit: "tbsp" },
      { name: "Sugar", amount: 1, unit: "tbsp" }
    ],
    steps: [
      "Peel horseradish outside or near ventilation.",
      "Grind tomatoes, horseradish, and garlic.",
      "Season with salt and sugar.",
      "Rest for 15 minutes and taste.",
      "Spoon into clean jars.",
      "Refrigerate and use within several weeks."
    ],
    tips: ["Keep cold for best punch.", "A food processor makes this much easier."],
    originStory: "This sauce made boiled meat and pelmeni feel like a celebration."
  }
];

export const categories: RecipeCategory[] = [
  "Varenie",
  "Pickles",
  "Ferments",
  "Compotes",
  "Sauces",
  "Winter Salads",
  "Mushrooms"
];
