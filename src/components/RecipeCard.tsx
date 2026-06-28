import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Recipe } from "../data/recipes";
import { colors } from "../theme/theme";

type Props = {
  recipe: Recipe;
  favorite: boolean;
  locked: boolean;
  onPress: () => void;
};

export function RecipeCard({ recipe, favorite, locked, onPress }: Props) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.card}>
      <View style={[styles.image, { backgroundColor: recipe.heroColor }]}>
        <Text style={styles.imageText}>{recipe.category}</Text>
      </View>
      <View style={styles.content}>
        <View style={styles.row}>
          <Text numberOfLines={2} style={styles.title}>{recipe.title}</Text>
          <Ionicons
            name={locked ? "lock-closed" : favorite ? "heart" : "heart-outline"}
            size={22}
            color={locked ? colors.amber : colors.berry}
          />
        </View>
        <Text numberOfLines={2} style={styles.description}>{recipe.description}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.meta}>{recipe.prepTime + recipe.cookTime} min</Text>
          <Text style={styles.meta}>{recipe.difficulty}</Text>
          <Text style={styles.meta}>{recipe.yield}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: "hidden",
    marginBottom: 14
  },
  image: {
    height: 104,
    justifyContent: "flex-end",
    padding: 14
  },
  imageText: {
    color: colors.white,
    fontWeight: "800",
    fontSize: 14
  },
  content: {
    padding: 14,
    gap: 8
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12
  },
  title: {
    flex: 1,
    color: colors.ink,
    fontSize: 20,
    fontWeight: "800"
  },
  description: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: 22
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  meta: {
    color: colors.green,
    fontSize: 14,
    fontWeight: "700"
  }
});
