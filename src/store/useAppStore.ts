import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

type AppState = {
  favoriteIds: string[];
  shoppingRecipeIds: string[];
  metric: boolean;
  premiumUnlocked: boolean;
  toggleFavorite: (id: string) => void;
  toggleShoppingRecipe: (id: string) => void;
  toggleUnits: () => void;
  unlockPremiumForPreview: () => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      favoriteIds: [],
      shoppingRecipeIds: [],
      metric: true,
      premiumUnlocked: false,
      toggleFavorite: (id) =>
        set((state) => ({
          favoriteIds: state.favoriteIds.includes(id)
            ? state.favoriteIds.filter((recipeId) => recipeId !== id)
            : [...state.favoriteIds, id]
        })),
      toggleShoppingRecipe: (id) =>
        set((state) => ({
          shoppingRecipeIds: state.shoppingRecipeIds.includes(id)
            ? state.shoppingRecipeIds.filter((recipeId) => recipeId !== id)
            : [...state.shoppingRecipeIds, id]
        })),
      toggleUnits: () => set((state) => ({ metric: !state.metric })),
      unlockPremiumForPreview: () => set({ premiumUnlocked: true })
    }),
    {
      name: "zagotovki-storage",
      storage: createJSONStorage(() => AsyncStorage)
    }
  )
);
