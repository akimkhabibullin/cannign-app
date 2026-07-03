import { create } from "zustand";
import { recipes as bundledRecipes, Recipe } from "../data/recipes";
import { mapRecipeRowToRecipe } from "../services/recipeAdapter";
import { getRecipes } from "../services/recipeService";

type RecipeSource = "loading" | "supabase" | "bundled";

type RecipeState = {
  recipes: Recipe[];
  source: RecipeSource;
  loading: boolean;
  hasLoaded: boolean;
  error: string | null;
  loadRecipes: () => Promise<void>;
};

export const useRecipeStore = create<RecipeState>((set, get) => ({
  recipes: [],
  source: "loading",
  loading: false,
  hasLoaded: false,
  error: null,
  loadRecipes: async () => {
    if (get().loading) {
      return;
    }

    set({ loading: true, error: null });

    try {
      const rows = await getRecipes();
      if (rows.length === 0) {
        set({
          recipes: bundledRecipes,
          source: "bundled",
          loading: false,
          hasLoaded: true,
          error: "Supabase returned no recipes, so bundled recipes are being shown."
        });
        return;
      }

      set({
        recipes: rows.map(mapRecipeRowToRecipe),
        source: "supabase",
        loading: false,
        hasLoaded: true,
        error: null
      });
    } catch (error) {
      set({
        recipes: bundledRecipes,
        source: "bundled",
        loading: false,
        hasLoaded: true,
        error: error instanceof Error ? error.message : "Could not load recipes from Supabase."
      });
    }
  }
}));
