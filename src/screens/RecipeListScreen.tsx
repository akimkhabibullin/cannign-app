import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { FlatList, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { AppMenu } from "../components/AppMenu";
import { GlassButton } from "../components/GlassButton";
import { RecipeCard } from "../components/RecipeCard";
import { categories, RecipeCategory, recipes } from "../data/recipes";
import { RootStackParamList } from "../navigation/types";
import { useAppStore } from "../store/useAppStore";
import { colors } from "../theme/theme";

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export function RecipeListScreen() {
  const navigation = useNavigation<Navigation>();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<RecipeCategory | "All" | "Premium">("All");
  const favoriteIds = useAppStore((state) => state.favoriteIds);
  const premiumUnlocked = useAppStore((state) => state.premiumUnlocked);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return recipes.filter((recipe) => {
      const matchesCategory =
        category === "All" || (category === "Premium" ? recipe.isPremium : recipe.category === category);
      const matchesQuery =
        normalized.length === 0 ||
        recipe.title.toLowerCase().includes(normalized) ||
        recipe.description.toLowerCase().includes(normalized) ||
        recipe.ingredients.some((ingredient) => ingredient.name.toLowerCase().includes(normalized));
      return matchesCategory && matchesQuery;
    });
  }, [category, query]);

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
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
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
  }
});
