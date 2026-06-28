import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { RecipeCard } from "../components/RecipeCard";
import { recipes } from "../data/recipes";
import { RootStackParamList } from "../navigation/types";
import { useAppStore } from "../store/useAppStore";
import { colors } from "../theme/theme";

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export function FavoritesScreen() {
  const navigation = useNavigation<Navigation>();
  const favoriteIds = useAppStore((state) => state.favoriteIds);
  const premiumUnlocked = useAppStore((state) => state.premiumUnlocked);
  const favorites = recipes.filter((recipe) => favoriteIds.includes(recipe.id));

  if (favorites.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.title}>Saved recipes</Text>
        <Text style={styles.text}>Tap the heart on any recipe to keep it here for the season.</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={favorites}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <RecipeCard
          recipe={item}
          favorite
          locked={item.isPremium && !premiumUnlocked}
          onPress={() => navigation.navigate("RecipeDetail", { recipeId: item.id })}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    padding: 18,
    paddingTop: 72,
    paddingBottom: 120
  },
  empty: {
    flex: 1,
    justifyContent: "center",
    padding: 28,
    backgroundColor: colors.cream
  },
  title: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: "900",
    marginBottom: 8
  },
  text: {
    color: colors.muted,
    fontSize: 18,
    lineHeight: 26
  }
});
