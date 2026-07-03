import { Recipe, RecipeCategory } from "../data/recipes";
import { RecipeRow } from "./recipeService";

const categoryMap: Record<RecipeRow["category"], RecipeCategory> = {
  jam: "Varenie",
  pickle: "Pickles",
  ferment: "Ferments",
  compote: "Compotes",
  sauce: "Sauces",
  mushroom: "Mushrooms",
  other: "Winter Salads"
};

const heroColors: Record<RecipeCategory, string> = {
  Varenie: "#B63D4A",
  Pickles: "#2F7D58",
  Ferments: "#D8B84F",
  Compotes: "#D99E3B",
  Sauces: "#B23A2F",
  "Winter Salads": "#D96732",
  Mushrooms: "#7B5B3A"
};

const difficultyMap = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard"
} as const;

export function mapRecipeRowToRecipe(row: RecipeRow): Recipe {
  const category = categoryMap[row.category] ?? "Winter Salads";

  return {
    id: row.id,
    title: row.title,
    category,
    description: row.description ?? "A preserved recipe from the Zagatovki kitchen.",
    prepTime: row.prep_time ?? 0,
    cookTime: row.cook_time ?? 0,
    difficulty: row.difficulty ? difficultyMap[row.difficulty] : "Medium",
    yield: row.yield ?? "See recipe notes",
    isPremium: row.is_premium,
    heroColor: heroColors[category],
    ingredients: normalizeIngredients(row.ingredients),
    steps: normalizeSteps(row.steps),
    tips: normalizeTips(row.tips),
    originStory: row.origin_story ?? "",
    safety: {
      processingMethod: row.processing_method ?? "not_shelf_stable",
      acidityLevel: row.acidity_level ?? "unknown",
      shelfStable: row.shelf_stable ?? false,
      requiresRefrigeration: row.requires_refrigeration ?? true,
      jarSize: row.jar_size ?? "Verify with tested source",
      headspace: row.headspace ?? "Verify with tested source",
      baseProcessingTimeMinutes: row.base_processing_time_minutes,
      altitudeAdjustmentNotes: row.altitude_adjustment_notes ?? "Verify altitude adjustments with a trusted canning authority.",
      pressureCanningNotes: row.pressure_canning_notes ?? "Verify pressure guidance with a trusted canning authority.",
      safetyNotes: row.safety_notes ?? "Verify this recipe with tested canning guidance before preserving.",
      testedSourceNote:
        row.tested_source_note ??
        "Use this app for organization only and verify with Ball, university extension, USDA/NCHFP-style resources, or a local extension office.",
      beginnerFriendly: row.beginner_friendly ?? false,
      storageGuidance: row.storage_guidance ?? "Follow tested storage guidance for this recipe.",
      spoilageWarning: row.spoilage_warning ?? "Discard jars with failed seals, gas, mold, leaking, or off odors.",
      equipmentNeeded: Array.isArray(row.equipment_needed) ? row.equipment_needed : [],
      doNotModifyWarning: row.do_not_modify_warning ?? true
    }
  };
}

function normalizeIngredients(value: RecipeRow["ingredients"]): Recipe["ingredients"] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((ingredient) => ingredient && typeof ingredient.name === "string")
    .map((ingredient) => ({
      name: ingredient.name,
      amount: Number.isFinite(ingredient.amount) ? ingredient.amount : 0,
      unit: ingredient.unit ?? ""
    }));
}

function normalizeSteps(value: RecipeRow["steps"]): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((step) => (typeof step === "string" ? step : step?.description))
    .filter((description): description is string => Boolean(description));
}

function normalizeTips(value: string | null): string[] {
  if (!value) {
    return ["Verify processing details with a tested canning source before preserving."];
  }

  return value
    .split(/\n+/)
    .map((tip) => tip.trim())
    .filter(Boolean);
}
