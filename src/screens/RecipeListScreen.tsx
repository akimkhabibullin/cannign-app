import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import { FlatList, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { AppMenu } from "../components/AppMenu";
import { GlassButton } from "../components/GlassButton";
import { RecipeCard } from "../components/RecipeCard";
import { categories, RecipeCategory } from "../data/recipes";
import { RootStackParamList } from "../navigation/types";
import { useAppStore } from "../store/useAppStore";
import { useRecipeStore } from "../store/useRecipeStore";
import { colors, fonts } from "../theme/theme";

type Navigation = NativeStackNavigationProp<RootStackParamList>;

type Props = {
  initialQuery?: string;
  requestKey?: number;
};

export function RecipeListScreen({ initialQuery, requestKey }: Props) {
  const navigation = useNavigation<Navigation>();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<RecipeCategory | "All" | "Premium">("All");
  const favoriteIds = useAppStore((state) => state.favoriteIds);
  const premiumUnlocked = useAppStore((state) => state.premiumUnlocked);
  const favoriteCategories = useAppStore((state) => state.favoriteCategories);
  const experienceLevel = useAppStore((state) => state.experienceLevel);
  const recipes = useRecipeStore((state) => state.recipes);
  const loading = useRecipeStore((state) => state.loading);
  const hasLoaded = useRecipeStore((state) => state.hasLoaded);
  const error = useRecipeStore((state) => state.error);
  const loadRecipes = useRecipeStore((state) => state.loadRecipes);

  useEffect(() => {
    if (!hasLoaded) {
      void loadRecipes();
    }
  }, [hasLoaded, loadRecipes]);

  useEffect(() => {
    if (initialQuery !== undefined) {
      setQuery(initialQuery);
      setCategory("All");
    }
  }, [initialQuery, requestKey]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return recipes
      .filter((recipe) => {
        const matchesCategory =
          category === "All" || (category === "Premium" ? recipe.isPremium : recipe.category === category);
        const matchesQuery =
          normalized.length === 0 ||
          recipe.title.toLowerCase().includes(normalized) ||
          recipe.description.toLowerCase().includes(normalized) ||
          recipe.ingredients.some((ingredient) => ingredient.name.toLowerCase().includes(normalized));
        return matchesCategory && matchesQuery;
      })
      .sort((left, right) => recipeRank(right, favoriteCategories, experienceLevel) - recipeRank(left, favoriteCategories, experienceLevel));
  }, [category, experienceLevel, favoriteCategories, query, recipes]);

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <TextInput
          accessibilityLabel="Search recipes"
          placeholder="Search by recipe or ingredient"
          placeholderTextColor={colors.muted}
          value={query}
          onChangeText={setQuery}
          style={styles.search}
        />
        <AppMenu />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {(["Premium", "All", ...categories] as const).map((item) => (
          <GlassButton
            key={item}
            label={item}
            selected={category === item}
            onPress={() => setCategory(item)}
            icon={item === "Premium" ? <Ionicons name="lock-closed" size={16} color={colors.amber} /> : undefined}
          />
        ))}
      </ScrollView>
      {loading && recipes.length === 0 ? <Text style={styles.status}>Loading recipes from Supabase...</Text> : null}
      {error ? <Text style={styles.status}>{error}</Text> : null}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListFooterComponent={<Text style={styles.footerNote}>New recipes are coming every month. Stay tuned!</Text>}
        renderItem={({ item }) => (
          <RecipeCard
            recipe={item}
            favorite={favoriteIds.includes(item.id)}
            locked={item.isPremium && !premiumUnlocked}
            onPress={() => navigation.navigate("RecipeDetail", { recipeId: item.id })}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingTop: 56,
    backgroundColor: colors.cream
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 18
  },
  search: {
    flex: 1,
    minHeight: 52,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    color: colors.ink,
    fontSize: 17
  },
  filters: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    gap: 10
  },
  list: {
    paddingHorizontal: 18,
    paddingBottom: 120
  },
  footerNote: {
    paddingTop: 8,
    paddingBottom: 20,
    color: colors.muted,
    fontSize: 16,
    lineHeight: 22,
    fontFamily: fonts.brand,
    textAlign: "center"
  },
  status: {
    paddingHorizontal: 18,
    paddingBottom: 10,
    color: colors.muted,
    fontSize: 14,
    fontWeight: "700"
  }
});

function recipeRank(recipe: { category: string; safety?: { beginnerFriendly: boolean } }, favoriteCategories: string[], experienceLevel: string) {
  const categoryScore = favoriteCategories.includes(recipe.category) ? 3 : 0;
  const beginnerScore = experienceLevel === "beginner" && recipe.safety?.beginnerFriendly ? 2 : 0;

  return categoryScore + beginnerScore;
}
