import { supabase } from "../../supabase";
import { AcidityLevel, ProcessingMethod } from "../utils/canningSafety";

export type RecipeRow = {
  id: string;
  title: string;
  category: "jam" | "pickle" | "ferment" | "compote" | "sauce" | "mushroom" | "other";
  description: string | null;
  ingredients: Array<{ name: string; amount: number; unit: string }>;
  steps: Array<{ step: number; description: string }>;
  prep_time: number | null;
  cook_time: number | null;
  difficulty: "easy" | "medium" | "hard" | null;
  yield: string | null;
  is_premium: boolean;
  image_urls: string[] | null;
  tips: string | null;
  origin_story: string | null;
  season: "spring" | "summer" | "autumn" | "winter" | "year-round" | null;
  featured: boolean;
  processing_method: ProcessingMethod | null;
  acidity_level: AcidityLevel | null;
  shelf_stable: boolean | null;
  requires_refrigeration: boolean | null;
  jar_size: string | null;
  headspace: string | null;
  base_processing_time_minutes: number | null;
  altitude_adjustment_notes: string | null;
  pressure_canning_notes: string | null;
  safety_notes: string | null;
  tested_source_note: string | null;
  beginner_friendly: boolean | null;
  storage_guidance: string | null;
  spoilage_warning: string | null;
  equipment_needed: string[] | null;
  do_not_modify_warning: boolean | null;
  created_at: string;
};

export type UserProfile = {
  id?: string;
  auth_id: string;
  first_name?: string | null;
  last_name?: string | null;
  phone?: string | null;
  units?: "metric" | "imperial" | null;
  altitude_feet?: number | null;
  experience_level?: "beginner" | "intermediate" | "advanced" | null;
  favorite_categories?: string[] | null;
  recommendation_preferences?: string[] | null;
  safety_acknowledged?: boolean;
  safety_acknowledged_at?: string | null;
  family_name?: string | null;
  motivation?: "stockpile" | "learn" | "nostalgia" | "casual" | "experiment" | null;
  skill_level?: "beginner" | "intermediate" | "advanced" | "experimental" | null;
  favorite_ingredients?: string[] | null;
  notifications_enabled?: boolean;
  is_premium?: boolean;
  email?: string | null;
  onboarding_completed?: boolean;
};

export type ShoppingItem = {
  id: string;
  name: string;
  amount?: number;
  unit?: string;
  group?: "produce" | "pantry" | "equipment" | "other";
  purchased?: boolean;
};

function throwIfError<T>(data: T, error: unknown): T {
  if (error) {
    throw error;
  }

  return data;
}

export async function ensureAnonymousSession() {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) {
    throw sessionError;
  }

  if (sessionData.session) {
    return sessionData.session;
  }

  const { data, error } = await supabase.auth.signInAnonymously();
  if (error) {
    throw error;
  }

  return data.session;
}

export async function getCurrentAuthId() {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    return null;
  }

  return data.user.id;
}

export async function getRecipes() {
  const { data, error } = await supabase.from("recipes").select("*").order("created_at", { ascending: false });
  return throwIfError((data ?? []) as RecipeRow[], error);
}

export async function getRecipeById(id: string) {
  const { data, error } = await supabase.from("recipes").select("*").eq("id", id).single();
  return throwIfError(data as RecipeRow, error);
}

export async function getRecipesByCategory(category: RecipeRow["category"]) {
  const { data, error } = await supabase.from("recipes").select("*").eq("category", category).order("title");
  return throwIfError((data ?? []) as RecipeRow[], error);
}

export async function getFeaturedRecipes() {
  const { data, error } = await supabase.from("recipes").select("*").eq("featured", true).order("title");
  return throwIfError((data ?? []) as RecipeRow[], error);
}

export async function getUserProfile(authId: string) {
  const { data, error } = await supabase.from("users").select("*").eq("auth_id", authId).maybeSingle();
  return throwIfError(data as UserProfile | null, error);
}

export async function saveUserProfile(authId: string, data: Omit<Partial<UserProfile>, "auth_id">) {
  const { data: saved, error } = await supabase
    .from("users")
    .upsert({ ...data, auth_id: authId, last_active: new Date().toISOString() }, { onConflict: "auth_id" })
    .select()
    .single();
  return throwIfError(saved as UserProfile, error);
}

export async function requestAccountDeletion(authId: string, email?: string | null) {
  const profile = (await getUserProfile(authId)) ?? (await saveUserProfile(authId, { email: email ?? null }));
  const { data, error } = await supabase
    .from("account_deletion_requests")
    .insert({
      auth_id: authId,
      user_id: profile?.id ?? null,
      email: email ?? profile?.email ?? null,
      status: "requested",
      notes: "User requested account deletion from the Account page."
    })
    .select()
    .single();

  return throwIfError(data, error);
}

export async function getFavorites(userId: string) {
  const { data, error } = await supabase.from("favorites").select("recipe_ids").eq("user_id", userId).maybeSingle();
  return throwIfError((data?.recipe_ids ?? []) as string[], error);
}

export async function addFavorite(userId: string, recipeId: string) {
  const recipeIds = Array.from(new Set([...(await getFavorites(userId)), recipeId]));
  const { data, error } = await supabase
    .from("favorites")
    .upsert({ user_id: userId, recipe_ids: recipeIds, last_updated: new Date().toISOString() }, { onConflict: "user_id" })
    .select("recipe_ids")
    .single();
  return throwIfError((data?.recipe_ids ?? []) as string[], error);
}

export async function removeFavorite(userId: string, recipeId: string) {
  const recipeIds = (await getFavorites(userId)).filter((id) => id !== recipeId);
  const { data, error } = await supabase
    .from("favorites")
    .upsert({ user_id: userId, recipe_ids: recipeIds, last_updated: new Date().toISOString() }, { onConflict: "user_id" })
    .select("recipe_ids")
    .single();
  return throwIfError((data?.recipe_ids ?? []) as string[], error);
}

export async function getShoppingList(userId: string) {
  const { data, error } = await supabase.from("shopping_lists").select("items").eq("user_id", userId).maybeSingle();
  return throwIfError((data?.items ?? []) as ShoppingItem[], error);
}

export async function updateShoppingList(userId: string, items: ShoppingItem[]) {
  const { data, error } = await supabase
    .from("shopping_lists")
    .upsert({ user_id: userId, items, last_updated: new Date().toISOString() }, { onConflict: "user_id" })
    .select("items")
    .single();
  return throwIfError((data?.items ?? []) as ShoppingItem[], error);
}

export async function searchRecipes(query: string) {
  const normalized = query.trim();
  if (!normalized) {
    return getRecipes();
  }

  const { data, error } = await supabase
    .from("recipes")
    .select("*")
    .or(`title.ilike.%${normalized}%,description.ilike.%${normalized}%,ingredients::text.ilike.%${normalized}%`)
    .order("title");
  return throwIfError((data ?? []) as RecipeRow[], error);
}

export async function getRecipesBySeason(season: NonNullable<RecipeRow["season"]>) {
  const { data, error } = await supabase.from("recipes").select("*").eq("season", season).order("title");
  return throwIfError((data ?? []) as RecipeRow[], error);
}
