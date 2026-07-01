import { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { AppMenu } from "../components/AppMenu";
import { recipes } from "../data/recipes";
import { useAppStore } from "../store/useAppStore";
import { colors } from "../theme/theme";

export function ShoppingListScreen() {
  const shoppingRecipeIds = useAppStore((state) => state.shoppingRecipeIds);
  const selectedRecipes = recipes.filter((recipe) => shoppingRecipeIds.includes(recipe.id));

  const ingredients = useMemo(() => {
    const totals = new Map<string, { amount: number; unit: string }>();
    selectedRecipes.forEach((recipe) => {
      recipe.ingredients.forEach((ingredient) => {
        const key = `${ingredient.name}-${ingredient.unit}`;
        const current = totals.get(key);
        totals.set(key, {
          amount: (current?.amount ?? 0) + ingredient.amount,
          unit: ingredient.unit
        });
      });
    });
    return Array.from(totals.entries()).map(([key, value]) => ({
      name: key.replace(`-${value.unit}`, ""),
      ...value
    }));
  }, [selectedRecipes]);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Shopping list</Text>
          <Text style={styles.subtitle}>Add recipes from the detail screen and the ingredients combine here.</Text>
        </View>
        <AppMenu />
      </View>

      {selectedRecipes.length === 0 ? (
        <View style={styles.panel}>
          <Text style={styles.text}>No jars planned yet.</Text>
        </View>
      ) : (
        <>
          <View style={styles.panel}>
            {selectedRecipes.map((recipe) => (
              <Text key={recipe.id} style={styles.recipeName}>{recipe.title}</Text>
            ))}
          </View>
          <View style={styles.panel}>
            {ingredients.map((ingredient) => (
              <View key={`${ingredient.name}-${ingredient.unit}`} style={styles.row}>
                <Text style={styles.text}>{ingredient.name}</Text>
                <Text style={styles.amount}>{ingredient.amount} {ingredient.unit}</Text>
              </View>
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 18,
    paddingTop: 56,
    paddingBottom: 120,
    gap: 16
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
    fontWeight: "900"
  },
  subtitle: {
    color: colors.muted,
    fontSize: 18,
    lineHeight: 26
  },
  panel: {
    backgroundColor: colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    gap: 10
  },
  row: {
    minHeight: 38,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 14
  },
  recipeName: {
    color: colors.green,
    fontSize: 17,
    fontWeight: "900"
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
  }
});
