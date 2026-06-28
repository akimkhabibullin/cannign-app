import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { recipes } from "../data/recipes";
import { RootStackParamList } from "../navigation/types";
import { useAppStore } from "../store/useAppStore";
import { colors } from "../theme/theme";

type Props = NativeStackScreenProps<RootStackParamList, "RecipeDetail">;

export function RecipeDetailScreen({ route }: Props) {
  const recipe = recipes.find((item) => item.id === route.params.recipeId);
  const favoriteIds = useAppStore((state) => state.favoriteIds);
  const shoppingRecipeIds = useAppStore((state) => state.shoppingRecipeIds);
  const metric = useAppStore((state) => state.metric);
  const premiumUnlocked = useAppStore((state) => state.premiumUnlocked);
  const toggleFavorite = useAppStore((state) => state.toggleFavorite);
  const toggleShoppingRecipe = useAppStore((state) => state.toggleShoppingRecipe);
  const toggleUnits = useAppStore((state) => state.toggleUnits);
  const unlockPremiumForPreview = useAppStore((state) => state.unlockPremiumForPreview);

  if (!recipe) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Recipe not found</Text>
      </View>
    );
  }

  const locked = recipe.isPremium && !premiumUnlocked;
  const favorite = favoriteIds.includes(recipe.id);
  const inShoppingList = shoppingRecipeIds.includes(recipe.id);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <LinearGradient colors={[recipe.heroColor, "#2B211B"]} style={styles.hero}>
        <Text style={styles.category}>{recipe.category}</Text>
        <Text style={styles.heroTitle}>{recipe.title}</Text>
        <Text style={styles.heroSubtitle}>{recipe.description}</Text>
      </LinearGradient>

      {locked ? (
        <View style={styles.locked}>
          <Ionicons name="lock-closed" size={28} color={colors.amber} />
          <Text style={styles.lockedTitle}>Premium recipe</Text>
          <Text style={styles.text}>Connect StoreKit here for the $4.99-$7.99 one-time unlock.</Text>
          <Pressable style={styles.primaryButton} onPress={unlockPremiumForPreview}>
            <Text style={styles.primaryButtonText}>Preview unlock</Text>
          </Pressable>
        </View>
      ) : null}

      <View style={styles.actionRow}>
        <Pressable style={styles.iconButton} onPress={() => toggleFavorite(recipe.id)}>
          <Ionicons name={favorite ? "heart" : "heart-outline"} size={23} color={colors.berry} />
          <Text style={styles.iconButtonText}>{favorite ? "Saved" : "Save"}</Text>
        </Pressable>
        <Pressable style={styles.iconButton} onPress={() => toggleShoppingRecipe(recipe.id)}>
          <Ionicons name={inShoppingList ? "basket" : "basket-outline"} size={23} color={colors.green} />
          <Text style={styles.iconButtonText}>{inShoppingList ? "Added" : "List"}</Text>
        </Pressable>
        <Pressable style={styles.iconButton} onPress={toggleUnits}>
          <Ionicons name="scale-outline" size={23} color={colors.ink} />
          <Text style={styles.iconButtonText}>{metric ? "Metric" : "Imperial"}</Text>
        </Pressable>
      </View>

      <View style={styles.metaGrid}>
        <Meta label="Prep" value={`${recipe.prepTime} min`} />
        <Meta label="Cook" value={`${recipe.cookTime} min`} />
        <Meta label="Yield" value={recipe.yield} />
        <Meta label="Level" value={recipe.difficulty} />
      </View>

      <Text style={styles.sectionTitle}>Ingredients</Text>
      <View style={styles.panel}>
        {recipe.ingredients.map((ingredient) => (
          <View key={ingredient.name} style={styles.ingredientRow}>
            <Text style={styles.text}>{ingredient.name}</Text>
            <Text style={styles.ingredientAmount}>
              {ingredient.amount} {ingredient.unit}
            </Text>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Steps</Text>
      {recipe.steps.map((step, index) => (
        <View key={step} style={styles.stepRow}>
          <Text style={styles.stepNumber}>{index + 1}</Text>
          <Text style={styles.stepText}>{step}</Text>
        </View>
      ))}

      <Text style={styles.sectionTitle}>Grandmother&apos;s notes</Text>
      <View style={styles.panel}>
        {recipe.tips.map((tip) => (
          <Text key={tip} style={styles.text}>- {tip}</Text>
        ))}
        <Text style={styles.story}>{recipe.originStory}</Text>
      </View>
    </ScrollView>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metaBox}>
      <Text style={styles.metaLabel}>{label}</Text>
      <Text style={styles.metaValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 18,
    paddingTop: 88,
    paddingBottom: 44,
    gap: 18
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cream
  },
  hero: {
    minHeight: 260,
    borderRadius: 8,
    padding: 22,
    justifyContent: "flex-end"
  },
  category: {
    color: colors.paper,
    fontSize: 15,
    fontWeight: "900",
    marginBottom: 8
  },
  heroTitle: {
    color: colors.white,
    fontSize: 34,
    lineHeight: 38,
    fontWeight: "900"
  },
  heroSubtitle: {
    color: colors.paper,
    fontSize: 17,
    lineHeight: 24,
    marginTop: 8
  },
  title: {
    color: colors.ink,
    fontSize: 26,
    fontWeight: "900"
  },
  locked: {
    borderRadius: 8,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 18,
    gap: 10
  },
  lockedTitle: {
    color: colors.ink,
    fontSize: 21,
    fontWeight: "900"
  },
  primaryButton: {
    minHeight: 48,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.berry,
    marginTop: 4
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: 17,
    fontWeight: "900"
  },
  actionRow: {
    flexDirection: "row",
    gap: 10
  },
  iconButton: {
    flex: 1,
    minHeight: 54,
    borderRadius: 8,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 7
  },
  iconButtonText: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: "800"
  },
  metaGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10
  },
  metaBox: {
    flexBasis: "47%",
    flexGrow: 1,
    backgroundColor: colors.leaf,
    borderRadius: 8,
    padding: 14
  },
  metaLabel: {
    color: colors.green,
    fontSize: 13,
    fontWeight: "900"
  },
  metaValue: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: "900",
    marginTop: 3
  },
  sectionTitle: {
    color: colors.ink,
    fontSize: 23,
    fontWeight: "900"
  },
  panel: {
    backgroundColor: colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    gap: 10
  },
  ingredientRow: {
    minHeight: 38,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 14
  },
  ingredientAmount: {
    color: colors.berry,
    fontSize: 16,
    fontWeight: "900"
  },
  stepRow: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14
  },
  stepNumber: {
    width: 34,
    height: 34,
    borderRadius: 17,
    overflow: "hidden",
    textAlign: "center",
    lineHeight: 34,
    backgroundColor: colors.berry,
    color: colors.white,
    fontWeight: "900"
  },
  stepText: {
    flex: 1,
    color: colors.ink,
    fontSize: 17,
    lineHeight: 24
  },
  text: {
    color: colors.ink,
    fontSize: 17,
    lineHeight: 24
  },
  story: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: 23,
    fontStyle: "italic",
    marginTop: 4
  }
});
