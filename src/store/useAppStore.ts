import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

type AppState = {
  hasHydrated: boolean;
  onboardingCompleted: boolean;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  units: "metric" | "imperial";
  experienceLevel: "beginner" | "intermediate" | "advanced";
  favoriteCategories: string[];
  recommendationPreferences: string[];
  notificationsEnabled: boolean;
  safetyAcknowledged: boolean;
  isGuest: boolean;
  favoriteIds: string[];
  shoppingRecipeIds: string[];
  metric: boolean;
  altitudeFeet: number;
  premiumUnlocked: boolean;
  toggleFavorite: (id: string) => void;
  toggleShoppingRecipe: (id: string) => void;
  removeShoppingRecipe: (id: string) => void;
  toggleUnits: () => void;
  setAltitudeFeet: (altitudeFeet: number) => void;
  saveOnboarding: (data: OnboardingData) => void;
  updateAccountProfile: (data: Partial<OnboardingData>) => void;
  redoOnboarding: () => void;
  setHasHydrated: (hasHydrated: boolean) => void;
  unlockPremiumForPreview: () => void;
};

export type OnboardingData = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  units: "metric" | "imperial";
  altitudeFeet: number;
  experienceLevel: "beginner" | "intermediate" | "advanced";
  favoriteCategories: string[];
  recommendationPreferences: string[];
  notificationsEnabled: boolean;
  safetyAcknowledged: boolean;
  isGuest?: boolean;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      hasHydrated: false,
      onboardingCompleted: false,
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      units: "metric",
      experienceLevel: "beginner",
      favoriteCategories: [],
      recommendationPreferences: [],
      notificationsEnabled: false,
      safetyAcknowledged: false,
      isGuest: false,
      favoriteIds: [],
      shoppingRecipeIds: [],
      metric: true,
      altitudeFeet: 0,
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
      removeShoppingRecipe: (id) =>
        set((state) => ({
          shoppingRecipeIds: state.shoppingRecipeIds.filter((recipeId) => recipeId !== id)
        })),
      toggleUnits: () => set((state) => ({ metric: !state.metric })),
      setAltitudeFeet: (altitudeFeet) => set({ altitudeFeet: Math.max(0, Math.round(altitudeFeet)) }),
      saveOnboarding: (data) =>
        set({
          onboardingCompleted: true,
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: data.phone,
          units: data.units,
          metric: data.units === "metric",
          altitudeFeet: Math.max(0, Math.round(data.altitudeFeet)),
          experienceLevel: data.experienceLevel,
          favoriteCategories: data.favoriteCategories,
          recommendationPreferences: data.recommendationPreferences,
          notificationsEnabled: data.notificationsEnabled,
          safetyAcknowledged: data.safetyAcknowledged,
          isGuest: data.isGuest ?? false
        }),
      updateAccountProfile: (data) =>
        set((state) => ({
          firstName: data.firstName ?? state.firstName,
          lastName: data.lastName ?? state.lastName,
          email: data.email ?? state.email,
          phone: data.phone ?? state.phone,
          units: data.units ?? state.units,
          metric: data.units ? data.units === "metric" : state.metric,
          altitudeFeet:
            data.altitudeFeet === undefined ? state.altitudeFeet : Math.max(0, Math.round(data.altitudeFeet)),
          experienceLevel: data.experienceLevel ?? state.experienceLevel,
          favoriteCategories: data.favoriteCategories ?? state.favoriteCategories,
          recommendationPreferences: data.recommendationPreferences ?? state.recommendationPreferences,
          notificationsEnabled: data.notificationsEnabled ?? state.notificationsEnabled,
          safetyAcknowledged: data.safetyAcknowledged ?? state.safetyAcknowledged,
          isGuest: data.isGuest ?? state.isGuest
        })),
      redoOnboarding: () => set({ onboardingCompleted: false }),
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      unlockPremiumForPreview: () => set({ premiumUnlocked: true })
    }),
    {
      name: "zagotovki-storage",
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      }
    }
  )
);
