import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { GlassButton } from "../components/GlassButton";
import { RecipeCard } from "../components/RecipeCard";
import { recipes } from "../data/recipes";
import { RootStackParamList } from "../navigation/types";
import { useAppStore } from "../store/useAppStore";
import { colors } from "../theme/theme";

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export function HomeScreen() {
  const navigation = useNavigation<Navigation>();
  const favoriteIds = useAppStore((state) => state.favoriteIds);
  const premiumUnlocked = useAppStore((state) => state.premiumUnlocked);
  const featured = recipes.slice(0, 3);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <LinearGradient colors={["#FFF8EE", "#F2DCC2"]} style={styles.hero}>
        <Text style={styles.eyebrow}>Zagotovki</Text>
        <Text style={styles.title}>Authentic Russian preserves</Text>
        <Text style={styles.subtitle}>Passed down through generations, organized for today&apos;s kitchen.</Text>
        <View style={styles.actions}>
          <GlassButton label="Browse recipes" onPress={() => navigation.navigate("Tabs", { screen: "Recipes" })} />
          <GlassButton label="Shopping" selected onPress={() => navigation.navigate("Tabs", { screen: "Shopping" })} />
        </View>
      </LinearGradient>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Start with these jars</Text>
        <Text style={styles.sectionMeta}>{recipes.length} recipes</Text>
      </View>

      {featured.map((recipe) => (
        <RecipeCard
          key={recipe.id}
          recipe={recipe}
          favorite={favoriteIds.includes(recipe.id)}
          locked={recipe.isPremium && !premiumUnlocked}
          onPress={() => navigation.navigate("RecipeDetail", { recipeId: recipe.id })}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 18,
    paddingBottom: 110,
    gap: 18
  },
  hero: {
    minHeight: 280,
    justifyContent: "flex-end",
    padding: 22,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line
  },
  eyebrow: {
    color: colors.berry,
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 8
  },
  title: {
    color: colors.ink,
    fontSize: 30,
    lineHeight: 35,
    fontWeight: "900"
  },
  subtitle: {
    color: colors.muted,
    fontSize: 18,
    lineHeight: 26,
    marginTop: 10
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 18
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  sectionTitle: {
    color: colors.ink,
    fontSize: 24,
    fontWeight: "900"
  },
  sectionMeta: {
    color: colors.green,
    fontSize: 15,
    fontWeight: "800"
  }
});
