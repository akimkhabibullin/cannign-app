import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useEffect } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { AppMenu } from "../components/AppMenu";
import { RecipeCard } from "../components/RecipeCard";
import { RootStackParamList } from "../navigation/types";
import { useAppStore } from "../store/useAppStore";
import { useRecipeStore } from "../store/useRecipeStore";
import { colors, fonts } from "../theme/theme";

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export function FavoritesScreen() {
  const navigation = useNavigation<Navigation>();
  const favoriteIds = useAppStore((state) => state.favoriteIds);
  const premiumUnlocked = useAppStore((state) => state.premiumUnlocked);
  const recipes = useRecipeStore((state) => state.recipes);
  const hasLoaded = useRecipeStore((state) => state.hasLoaded);
  const loadRecipes = useRecipeStore((state) => state.loadRecipes);
  const favorites = recipes.filter((recipe) => favoriteIds.includes(recipe.id));

  useEffect(() => {
    if (!hasLoaded) {
      void loadRecipes();
    }
  }, [hasLoaded, loadRecipes]);

  if (favorites.length === 0) {
    return (
      <View style={styles.screen}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.title}>Saved recipes</Text>
            <Text style={styles.text}>Tap the heart on any recipe to keep it here for the season.</Text>
          </View>
          <View style={styles.menuSlot}>
            <AppMenu />
          </View>
        </View>
        <View style={styles.emptyState} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text numberOfLines={1} style={styles.title}>Saved recipes</Text>
        </View>
        <View style={styles.menuSlot}>
          <AppMenu />
        </View>
      </View>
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
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.cream
  },
  list: {
    padding: 18,
    paddingTop: 12,
    paddingBottom: 120
  },
  header: {
    minHeight: 84,
    paddingHorizontal: 18,
    paddingTop: 72,
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 14,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    backgroundColor: colors.cream,
    zIndex: 2
  },
  headerText: {
    flex: 1,
    minWidth: 0,
    maxWidth: "72%",
    paddingRight: 8
  },
  menuSlot: {
    width: 52,
    flexShrink: 0,
    alignItems: "flex-end"
  },
  emptyState: {
    flex: 1
  },
  title: {
    color: colors.ink,
    fontSize: 28,
    fontFamily: fonts.brand,
    marginBottom: 8,
    flexShrink: 1
  },
  text: {
    color: colors.muted,
    fontSize: 18,
    lineHeight: 26
  }
});
