import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useEffect, useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { AppMenu } from "../components/AppMenu";
import { Recipe } from "../data/recipes";
import { RootStackParamList } from "../navigation/types";
import { useAppStore } from "../store/useAppStore";
import { useRecipeStore } from "../store/useRecipeStore";
import { colors, elevations, fonts } from "../theme/theme";

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export function HomeScreen() {
  const navigation = useNavigation<Navigation>();
  const greeting = getGreeting();
  const firstName = useAppStore((state) => state.firstName);
  const favoriteCategories = useAppStore((state) => state.favoriteCategories);
  const favoriteIds = useAppStore((state) => state.favoriteIds);
  const shoppingRecipeIds = useAppStore((state) => state.shoppingRecipeIds);
  const recipes = useRecipeStore((state) => state.recipes);
  const hasLoaded = useRecipeStore((state) => state.hasLoaded);
  const loadRecipes = useRecipeStore((state) => state.loadRecipes);
  const displayName = firstName.trim() || "friend";

  useEffect(() => {
    if (!hasLoaded) {
      void loadRecipes();
    }
  }, [hasLoaded, loadRecipes]);

  const recommended = useMemo(
    () => getRecommendedRecipes(recipes, favoriteCategories, favoriteIds, shoppingRecipeIds),
    [favoriteCategories, favoriteIds, recipes, shoppingRecipeIds]
  );
  const seasonalProduce = useMemo(() => getSeasonalProduce(new Date()), []);
  const recentRecipe = useMemo(() => recommended[0] ?? recipes[0], [recommended, recipes]);
  const premiumRecipe = useMemo(() => recipes.find((recipe) => recipe.isPremium), [recipes]);

  function openRecipe(recipe?: Recipe) {
    if (recipe) {
      navigation.navigate("RecipeDetail", { recipeId: recipe.id });
    }
  }

  function openSeasonalRecipes(query: string) {
    navigation.navigate("Tabs", { screen: "Recipes", recipeQuery: query, requestKey: Date.now() });
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.greetingBlock}>
          <Text style={styles.greeting}>{greeting}, {displayName}</Text>
        </View>
        <AppMenu />
      </View>

      <SectionHeader icon="sparkles" title="Recommended For You" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalCards}>
        {recommended.map((recipe) => (
          <Pressable key={recipe.id} style={[styles.recommendedCard, { backgroundColor: recipe.heroColor }]} onPress={() => openRecipe(recipe)}>
            <Text numberOfLines={2} style={styles.recommendedTitle}>{recipe.title}</Text>
            <Text style={styles.recommendedMeta}>{recipe.cookTime + recipe.prepTime} min · {recipe.difficulty}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <SectionHeader icon="calendar" title="In Season" />
      <View style={styles.seasonGrid}>
        {seasonalProduce.map((item) => (
          <Pressable key={item.name} style={styles.produceChip} onPress={() => openSeasonalRecipes(item.query)}>
            <Text style={styles.produceEmoji}>{item.emoji}</Text>
            <Text style={styles.produceName}>{item.name}</Text>
          </Pressable>
        ))}
      </View>

      <SectionHeader icon="heart" title="Continue Where You Left Off" />
      <Pressable style={styles.wideCard} onPress={() => openRecipe(recentRecipe)}>
        <View style={[styles.recipeDot, { backgroundColor: recentRecipe?.heroColor ?? colors.berry }]} />
        <View style={styles.wideCardText}>
          <Text numberOfLines={1} style={styles.wideCardTitle}>{recentRecipe?.title ?? "Your next preserve"}</Text>
          <Text style={styles.wideCardMeta}>{recentRecipe ? `${recentRecipe.category} · ${recentRecipe.difficulty}` : "Open recipes to begin"}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.muted} />
      </Pressable>

      <SectionHeader icon="star" title="Premium Recipe of the Week" trailingIcon="lock-closed" />
      <Pressable style={styles.premiumCard} onPress={() => openRecipe(premiumRecipe)}>
        <View style={styles.lockBadge}>
          <Ionicons name="lock-closed" size={18} color={colors.amber} />
        </View>
        <View style={styles.premiumTextBlock}>
          <Text numberOfLines={1} style={styles.premiumTitle}>{premiumRecipe?.title ?? "Premium preserve"}</Text>
          <Text style={styles.premiumMeta}>Locked preview</Text>
        </View>
        <Text style={styles.unlockText}>Unlock Premium</Text>
      </Pressable>
    </ScrollView>
  );
}

function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 12) {
    return "Good morning";
  }

  if (hour < 17) {
    return "Good afternoon";
  }

  return "Good evening";
}

function getRecommendedRecipes(recipes: Recipe[], favoriteCategories: string[], favoriteIds: string[], shoppingRecipeIds: string[]) {
  const selectedRecipes = recipes.filter((recipe) => favoriteIds.includes(recipe.id) || shoppingRecipeIds.includes(recipe.id));
  const selectedCategories = new Set([...favoriteCategories, ...selectedRecipes.map((recipe) => recipe.category)]);
  const selectedIngredients = new Set(
    selectedRecipes.flatMap((recipe) => recipe.ingredients.map((ingredient) => normalizeIngredient(ingredient.name)))
  );

  const scored = recipes
    .filter((recipe) => !favoriteIds.includes(recipe.id) && !shoppingRecipeIds.includes(recipe.id))
    .map((recipe) => ({
      recipe,
      score:
        (selectedCategories.has(recipe.category) ? 8 : 0) +
        recipe.ingredients.filter((ingredient) => selectedIngredients.has(normalizeIngredient(ingredient.name))).length * 3 +
        (recipe.safety?.beginnerFriendly ? 1 : 0) +
        dailyRecipeWeight(recipe.id)
    }))
    .sort((left, right) => right.score - left.score)
    .map((item) => item.recipe);

  return uniqueRecipes([...scored, ...dailyShuffle(recipes)]).slice(0, 3);
}

function normalizeIngredient(name: string) {
  return name
    .toLowerCase()
    .replace(/\b(small|large|medium|prepared|fresh|red|green|black|white)\b/g, "")
    .replace(/s\b/g, "")
    .trim();
}

function dailyRecipeWeight(id: string) {
  const day = Math.floor(Date.now() / 86_400_000);
  return hashString(`${id}-${day}`) % 7;
}

function dailyShuffle(recipes: Recipe[]) {
  return [...recipes].sort((left, right) => dailyRecipeWeight(right.id) - dailyRecipeWeight(left.id));
}

function hashString(value: string) {
  return value.split("").reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 0);
}

function uniqueRecipes(recipes: Recipe[]) {
  const seen = new Set<string>();
  return recipes.filter((recipe) => {
    if (seen.has(recipe.id)) {
      return false;
    }
    seen.add(recipe.id);
    return true;
  });
}

function getSeasonalProduce(date: Date) {
  const month = date.getMonth();

  if (month >= 2 && month <= 4) {
    return [
      { name: "Rhubarb", query: "rhubarb", emoji: "🌿" },
      { name: "Radishes", query: "radish", emoji: "🌱" },
      { name: "Herbs", query: "dill", emoji: "🌿" }
    ];
  }

  if (month >= 5 && month <= 7) {
    return [
      { name: "Cucumbers", query: "cucumber", emoji: "🥒" },
      { name: "Strawberries", query: "strawberry", emoji: "🍓" },
      { name: "Tomatoes", query: "tomato", emoji: "🍅" }
    ];
  }

  if (month >= 8 && month <= 10) {
    return [
      { name: "Apples", query: "apple", emoji: "🍎" },
      { name: "Cabbage", query: "cabbage", emoji: "🥬" },
      { name: "Mushrooms", query: "mushroom", emoji: "🍄" }
    ];
  }

  return [
    { name: "Cabbage", query: "cabbage", emoji: "🥬" },
    { name: "Beets", query: "beet", emoji: "🫙" },
    { name: "Citrus", query: "lemon", emoji: "🍋" }
  ];
}

function SectionHeader({
  icon,
  title,
  trailingIcon
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  trailingIcon?: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Ionicons name={icon} size={20} color={colors.berry} />
      <Text style={styles.sectionTitle}>{title}</Text>
      {trailingIcon ? <Ionicons name={trailingIcon} size={18} color={colors.amber} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 18,
    paddingTop: 64,
    paddingBottom: 120,
    backgroundColor: colors.cream
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
    marginBottom: 18
  },
  greetingBlock: {
    flex: 1
  },
  greeting: {
    color: colors.ink,
    fontSize: 28,
    lineHeight: 42,
    paddingTop: 6,
    fontFamily: fonts.brand
  },
  hero: {
    borderRadius: 8,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.line,
    marginBottom: 26,
    ...elevations.level2
  },
  seasonLine: {
    color: colors.ink,
    fontSize: 24,
    lineHeight: 32,
    fontFamily: fonts.brand
  },
  heroCopy: {
    marginTop: 6,
    color: colors.muted,
    fontSize: 18,
    lineHeight: 25,
    fontWeight: "700"
  },
  primaryButton: {
    marginTop: 18,
    minHeight: 48,
    alignSelf: "flex-start",
    paddingHorizontal: 18,
    borderRadius: 8,
    backgroundColor: colors.berry,
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "900"
  },
  sectionHeader: {
    marginTop: 4,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  sectionTitle: {
    color: colors.ink,
    fontSize: 22,
    lineHeight: 30,
    fontFamily: fonts.brand
  },
  sectionSubtext: {
    marginTop: -6,
    marginBottom: 10,
    color: colors.muted,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "700"
  },
  horizontalCards: {
    gap: 12,
    paddingRight: 18,
    paddingBottom: 24
  },
  recommendedCard: {
    width: 236,
    minHeight: 150,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingTop: 22,
    paddingBottom: 16,
    justifyContent: "space-between",
    ...elevations.level2
  },
  cardCategory: {
    color: colors.paper,
    fontSize: 13,
    fontWeight: "900",
    textTransform: "uppercase"
  },
  recommendedTitle: {
    color: colors.white,
    fontSize: 24,
    lineHeight: 38,
    paddingTop: 4,
    fontFamily: fonts.brand
  },
  recommendedMeta: {
    color: colors.paper,
    fontSize: 14,
    fontWeight: "800"
  },
  seasonGrid: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 24
  },
  produceChip: {
    flex: 1,
    minHeight: 86,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
    gap: 5
  },
  produceEmoji: {
    fontSize: 25
  },
  produceName: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: "900"
  },
  wideCard: {
    minHeight: 78,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16
  },
  recipeDot: {
    width: 42,
    height: 42,
    borderRadius: 21
  },
  wideCardText: {
    flex: 1
  },
  wideCardTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: "900"
  },
  wideCardMeta: {
    marginTop: 3,
    color: colors.muted,
    fontSize: 14,
    fontWeight: "700"
  },
  shoppingCard: {
    minHeight: 92,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.paper,
    padding: 16,
    marginBottom: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12
  },
  inlineTitle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  shoppingTitle: {
    color: colors.ink,
    fontSize: 19,
    fontWeight: "900"
  },
  shoppingMeta: {
    marginTop: 7,
    color: colors.muted,
    fontSize: 15,
    fontWeight: "800"
  },
  viewLink: {
    color: colors.berry,
    fontSize: 15,
    fontWeight: "900"
  },
  popularList: {
    gap: 9,
    marginBottom: 24
  },
  popularRow: {
    minHeight: 58,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  smallSwatch: {
    width: 28,
    height: 28,
    borderRadius: 14
  },
  popularTitle: {
    flex: 1,
    color: colors.ink,
    fontSize: 16,
    fontWeight: "900"
  },
  premiumCard: {
    minHeight: 86,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(216,154,43,0.55)",
    backgroundColor: "#FFF0D1",
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12
  },
  lockBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center"
  },
  premiumTextBlock: {
    flex: 1
  },
  premiumTitle: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: "900"
  },
  premiumMeta: {
    marginTop: 3,
    color: colors.muted,
    fontSize: 14,
    fontWeight: "800"
  },
  unlockText: {
    color: colors.berry,
    fontSize: 14,
    fontWeight: "900"
  }
});
