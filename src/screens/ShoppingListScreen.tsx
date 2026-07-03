import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { AppMenu } from "../components/AppMenu";
import { Recipe } from "../data/recipes";
import { useAppStore } from "../store/useAppStore";
import { useRecipeStore } from "../store/useRecipeStore";
import { colors, fonts } from "../theme/theme";

type IngredientContribution = {
  recipeId: string;
  recipeTitle: string;
  color: string;
  amount: number;
  unit: string;
};

type GroupedIngredient = {
  name: string;
  unit: string;
  amount: number;
  contributions: IngredientContribution[];
};

const recipeAccentColors = ["#A93135", "#2F6F52", "#D89A2B", "#6D5BD0", "#C45A32", "#1F7A8C", "#8B4A7A", "#617A35"];

export function ShoppingListScreen() {
  const [focusedRecipeId, setFocusedRecipeId] = useState<string | null>(null);
  const [removingRecipeIds, setRemovingRecipeIds] = useState<string[]>([]);
  const shoppingRecipeIds = useAppStore((state) => state.shoppingRecipeIds);
  const removeShoppingRecipe = useAppStore((state) => state.removeShoppingRecipe);
  const recipes = useRecipeStore((state) => state.recipes);
  const hasLoaded = useRecipeStore((state) => state.hasLoaded);
  const loadRecipes = useRecipeStore((state) => state.loadRecipes);
  const selectedRecipes = recipes.filter((recipe) => shoppingRecipeIds.includes(recipe.id));
  const activeRecipes = selectedRecipes.filter((recipe) => !removingRecipeIds.includes(recipe.id));
  const recipeColors = useMemo(() => buildRecipeColors(selectedRecipes), [selectedRecipes]);

  useEffect(() => {
    if (!hasLoaded) {
      void loadRecipes();
    }
  }, [hasLoaded, loadRecipes]);

  const ingredients = useMemo(() => {
    const totals = new Map<string, GroupedIngredient>();
    activeRecipes.forEach((recipe) => {
      recipe.ingredients.forEach((ingredient) => {
        const key = `${ingredient.name}-${ingredient.unit}`;
        const current = totals.get(key) ?? {
          name: ingredient.name,
          unit: ingredient.unit,
          amount: 0,
          contributions: []
        };
        const contribution = current.contributions.find((item) => item.recipeId === recipe.id);

        current.amount += ingredient.amount;
        if (contribution) {
          contribution.amount += ingredient.amount;
        } else {
          current.contributions.push({
            recipeId: recipe.id,
            recipeTitle: recipe.title,
            color: recipeColors.get(recipe.id) ?? colors.berry,
            amount: ingredient.amount,
            unit: ingredient.unit
          });
        }
        totals.set(key, current);
      });
    });
    const allIngredients = Array.from(totals.values()).sort((left, right) => left.name.localeCompare(right.name));

    if (!focusedRecipeId) {
      return allIngredients;
    }

    return allIngredients
      .map((ingredient) => {
        const contributions = ingredient.contributions.filter((item) => item.recipeId === focusedRecipeId);
        return {
          ...ingredient,
          amount: contributions.reduce((sum, item) => sum + item.amount, 0),
          contributions
        };
      })
      .filter((ingredient) => ingredient.contributions.length > 0);
  }, [activeRecipes, focusedRecipeId, recipeColors]);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Shopping list</Text>
        </View>
        <AppMenu />
      </View>

      {selectedRecipes.length === 0 ? (
        <View style={styles.panel}>
          <Text style={styles.text}>Your ingredients will appear here once you add a recipe to your list.</Text>
        </View>
      ) : (
        <>
          <View style={styles.recipeList}>
            {selectedRecipes.map((recipe) => (
              <RecipeLegendItem
                key={recipe.id}
                recipe={recipe}
                color={recipeColors.get(recipe.id) ?? colors.berry}
                focused={focusedRecipeId === recipe.id}
                onFocus={() => setFocusedRecipeId((current) => (current === recipe.id ? null : recipe.id))}
                onRemoveStart={() => {
                  setRemovingRecipeIds((ids) => (ids.includes(recipe.id) ? ids : [...ids, recipe.id]));
                  if (focusedRecipeId === recipe.id) {
                    setFocusedRecipeId(null);
                  }
                }}
                onRemove={() => {
                  removeShoppingRecipe(recipe.id);
                  setRemovingRecipeIds((ids) => ids.filter((id) => id !== recipe.id));
                }}
              />
            ))}
          </View>
          {focusedRecipeId ? (
            <Pressable accessibilityRole="button" onPress={() => setFocusedRecipeId(null)} style={styles.focusNotice}>
              <Text style={styles.focusNoticeText}>
                Showing {selectedRecipes.find((recipe) => recipe.id === focusedRecipeId)?.title}. Tap here to show everything.
              </Text>
            </Pressable>
          ) : null}
          <Pressable onPress={() => focusedRecipeId && setFocusedRecipeId(null)} style={styles.panel}>
            {ingredients.map((ingredient) => (
              <IngredientRow key={`${ingredient.name}-${ingredient.unit}`} ingredient={ingredient} />
            ))}
          </Pressable>
        </>
      )}
    </ScrollView>
  );
}

function RecipeLegendItem({
  recipe,
  color,
  focused,
  onFocus,
  onRemoveStart,
  onRemove
}: {
  recipe: Recipe;
  color: string;
  focused: boolean;
  onFocus: () => void;
  onRemoveStart: () => void;
  onRemove: () => void;
}) {
  const opacity = useRef(new Animated.Value(1)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const height = useRef(new Animated.Value(48)).current;
  const [removing, setRemoving] = useState(false);

  function handleRemove() {
    if (removing) {
      return;
    }

    setRemoving(true);
    onRemoveStart();
    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: 180, useNativeDriver: false }),
      Animated.timing(translateX, { toValue: 34, duration: 180, useNativeDriver: false }),
      Animated.timing(height, { toValue: 0, duration: 210, useNativeDriver: false })
    ]).start(({ finished }) => {
      if (finished) {
        onRemove();
      }
    });
  }

  return (
    <Animated.View style={{ height, opacity, transform: [{ translateX }], overflow: "hidden" }}>
      <Pressable
        accessibilityRole="button"
        onPress={onFocus}
        style={[
          styles.recipeLegendRow,
          focused && {
            borderColor: color,
            backgroundColor: colors.paper
          }
        ]}
      >
        <View style={[styles.colorDot, { backgroundColor: color }]} />
        <Text style={styles.recipeName}>{recipe.title}</Text>
        {focused ? <Ionicons name="checkmark-circle" size={20} color={color} /> : null}
        <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${recipe.title}`} onPress={handleRemove} style={styles.removeButton}>
          <Ionicons name="close" size={18} color={colors.berry} />
        </Pressable>
      </Pressable>
    </Animated.View>
  );
}

function IngredientRow({ ingredient }: { ingredient: GroupedIngredient }) {
  const [expanded, setExpanded] = useState(false);
  const hasManyContributors = ingredient.contributions.length > 2;
  const visibleContributions = hasManyContributors && !expanded ? ingredient.contributions.slice(0, 2) : ingredient.contributions;

  return (
    <View style={styles.ingredientCard}>
      <View style={styles.ingredientTopRow}>
        <View style={styles.ingredientTitleBlock}>
          <Text style={styles.text}>{ingredient.name}</Text>
          <Text style={styles.totalAmount}>
            Total {formatAmount(ingredient.amount)} {ingredient.unit}
          </Text>
        </View>
        {hasManyContributors ? (
          <Pressable accessibilityRole="button" onPress={() => setExpanded((value) => !value)} style={styles.dropdownButton}>
            <Ionicons name={expanded ? "chevron-up" : "chevron-down"} size={18} color={colors.berry} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.contributionWrap}>
        {visibleContributions.map((item) => (
          <View key={item.recipeId} style={[styles.contributionPill, { borderColor: item.color }]}>
            <View style={[styles.colorDotSmall, { backgroundColor: item.color }]} />
            <Text numberOfLines={1} style={styles.contributionRecipe}>{item.recipeTitle}</Text>
            <Text style={[styles.contributionAmount, { color: item.color }]}>
              {formatAmount(item.amount)} {item.unit}
            </Text>
          </View>
        ))}
        {hasManyContributors && !expanded ? (
          <Text style={styles.moreText}>+{ingredient.contributions.length - 2} more</Text>
        ) : null}
      </View>
    </View>
  );
}

function buildRecipeColors(recipes: Recipe[]) {
  return new Map(recipes.map((recipe, index) => [recipe.id, recipeAccentColors[index % recipeAccentColors.length]]));
}

function formatAmount(amount: number) {
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(1);
}

const styles = StyleSheet.create({
  content: {
    padding: 18,
    paddingTop: 56,
    paddingBottom: 120,
    gap: 10
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 14
  },
  headerText: {
    flex: 1
  },
  title: {
    color: colors.ink,
    fontSize: 32,
    fontFamily: fonts.brand
  },
  panel: {
    backgroundColor: colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    gap: 10
  },
  recipeList: {
    gap: 8
  },
  recipeLegendRow: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    paddingHorizontal: 8,
    paddingVertical: 6
  },
  colorDot: {
    width: 14,
    height: 14,
    borderRadius: 7
  },
  row: {
    minHeight: 38,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 14
  },
  recipeName: {
    flex: 1,
    color: colors.ink,
    fontSize: 17,
    fontWeight: "900"
  },
  removeButton: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.paper
  },
  focusNotice: {
    minHeight: 42,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.paper,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12
  },
  focusNoticeText: {
    color: colors.berry,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "900",
    textAlign: "center"
  },
  text: {
    color: colors.ink,
    fontSize: 17,
    lineHeight: 24
  },
  amount: {
    color: colors.berry,
    fontSize: 16,
    fontWeight: "900"
  },
  ingredientCard: {
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 12,
    gap: 10
  },
  ingredientTopRow: {
    minHeight: 38,
    flexDirection: "row",
    alignItems: "center",
    gap: 12
  },
  ingredientTitleBlock: {
    flex: 1
  },
  totalAmount: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "800"
  },
  dropdownButton: {
    width: 38,
    height: 38,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.paper
  },
  contributionWrap: {
    gap: 8
  },
  contributionPill: {
    minHeight: 38,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 10,
    backgroundColor: colors.cream
  },
  colorDotSmall: {
    width: 10,
    height: 10,
    borderRadius: 5
  },
  contributionRecipe: {
    flex: 1,
    color: colors.ink,
    fontSize: 14,
    fontWeight: "800"
  },
  contributionAmount: {
    fontSize: 14,
    fontWeight: "900"
  },
  moreText: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: "800",
    textAlign: "right"
  }
});
