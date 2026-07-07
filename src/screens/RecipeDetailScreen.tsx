import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { ReactNode, useEffect, useRef } from "react";
import { Animated, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { recipeSafety } from "../data/recipes";
import { RootStackParamList } from "../navigation/types";
import { useAppStore } from "../store/useAppStore";
import { useRecipeStore } from "../store/useRecipeStore";
import { colors, elevations, fonts } from "../theme/theme";
import {
  CANNING_SAFETY_DISCLAIMER,
  CanningSafety,
  formatProcessingMethod,
  getPressureCanningGuidance,
  getWaterBathAdjustedTime
} from "../utils/canningSafety";

type Props = NativeStackScreenProps<RootStackParamList, "RecipeDetail">;

export function RecipeDetailScreen({ route }: Props) {
  const recipes = useRecipeStore((state) => state.recipes);
  const loading = useRecipeStore((state) => state.loading);
  const hasLoaded = useRecipeStore((state) => state.hasLoaded);
  const loadRecipes = useRecipeStore((state) => state.loadRecipes);
  const recipe = recipes.find((item) => item.id === route.params.recipeId);
  const favoriteIds = useAppStore((state) => state.favoriteIds);
  const shoppingRecipeIds = useAppStore((state) => state.shoppingRecipeIds);
  const metric = useAppStore((state) => state.metric);
  const altitudeFeet = useAppStore((state) => state.altitudeFeet);
  const premiumUnlocked = useAppStore((state) => state.premiumUnlocked);
  const toggleFavorite = useAppStore((state) => state.toggleFavorite);
  const toggleShoppingRecipe = useAppStore((state) => state.toggleShoppingRecipe);
  const toggleUnits = useAppStore((state) => state.toggleUnits);
  const setAltitudeFeet = useAppStore((state) => state.setAltitudeFeet);
  const unlockPremiumForPreview = useAppStore((state) => state.unlockPremiumForPreview);

  useEffect(() => {
    if (!hasLoaded) {
      void loadRecipes();
    }
  }, [hasLoaded, loadRecipes]);

  if (!recipe) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>{loading ? "Loading recipe..." : "Recipe not found"}</Text>
      </View>
    );
  }

  const locked = recipe.isPremium && !premiumUnlocked;
  const favorite = favoriteIds.includes(recipe.id);
  const inShoppingList = shoppingRecipeIds.includes(recipe.id);
  const safety = recipe.safety ?? recipeSafety[recipe.id];
  const strongSafetyWarning = safety ? needsStrongSafetyWarning(safety) : false;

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
        <AnimatedActionButton
          icon={<Ionicons name={favorite ? "heart" : "heart-outline"} size={23} color={colors.berry} />}
          label={favorite ? "Saved" : "Save"}
          onPress={() => toggleFavorite(recipe.id)}
        />
        <AnimatedActionButton
          icon={<Ionicons name={inShoppingList ? "basket" : "basket-outline"} size={23} color={colors.green} />}
          label={inShoppingList ? "Added" : "List"}
          onPress={() => toggleShoppingRecipe(recipe.id)}
        />
        <AnimatedActionButton
          icon={<Ionicons name="scale-outline" size={23} color={colors.ink} />}
          label={metric ? "Metric" : "Imperial"}
          onPress={toggleUnits}
        />
      </View>

      {safety ? (
        <View style={styles.safetyPanel}>
          <View style={styles.safetyHeader}>
            <Ionicons name="shield-checkmark-outline" size={24} color={colors.green} />
            <Text style={styles.sectionTitle}>Canning safety</Text>
          </View>

          <View style={[styles.safetyBanner, strongSafetyWarning && styles.strongSafetyBanner]}>
            <Ionicons name={strongSafetyWarning ? "warning-outline" : "information-circle-outline"} size={21} color={strongSafetyWarning ? colors.berry : colors.green} />
            <Text style={styles.safetyBannerText}>
              {strongSafetyWarning
                ? "This recipe is not marked as shelf-stable. Store as directed and do not treat it as pantry-safe unless verified with tested guidance."
                : "Always verify canning safety with trusted tested sources before preserving."}
            </Text>
          </View>

          <Text style={styles.disclaimer}>{CANNING_SAFETY_DISCLAIMER}</Text>

          <View style={styles.safetyGrid}>
            <SafetyMeta label="Method" value={formatProcessingMethod(safety.processingMethod)} />
            <SafetyMeta label="Jar size" value={safety.jarSize} />
            <SafetyMeta label="Headspace" value={safety.headspace} />
            <SafetyMeta
              label="Base time"
              value={safety.baseProcessingTimeMinutes === null ? "Not shelf-stable processing" : `${safety.baseProcessingTimeMinutes} min`}
            />
          </View>

          <View style={styles.altitudeRow}>
            <View style={styles.altitudeText}>
              <Text style={styles.safetyLabel}>Your altitude</Text>
              <Text style={styles.safetyBody}>Used for water-bath time and pressure guidance.</Text>
            </View>
            <TextInput
              accessibilityLabel="Altitude in feet"
              keyboardType="number-pad"
              value={String(altitudeFeet)}
              onChangeText={(value) => setAltitudeFeet(Number(value.replace(/[^0-9]/g, "")) || 0)}
              style={styles.altitudeInput}
            />
          </View>

          <Text style={styles.safetyBody}>{getAdjustedSafetyText(safety, altitudeFeet)}</Text>

          <SafetyNote label="Storage" value={safety.storageGuidance} />
          <SafetyNote label="Spoilage warning" value={safety.spoilageWarning} />
          <SafetyNote label="Do not modify" value={safety.doNotModifyWarning ? safety.safetyNotes : "Use only tested substitutions."} />
        </View>
      ) : null}

      <View style={styles.lockableContent}>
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

        {locked ? (
          <BlurView intensity={58} tint="light" style={styles.detailLockOverlay}>
            <View style={styles.detailLockBadge}>
              <Ionicons name="lock-closed" size={36} color={colors.amber} />
              <Text style={styles.detailLockText}>Premium content</Text>
            </View>
          </BlurView>
        ) : null}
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

function SafetyMeta({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.safetyMeta}>
      <Text style={styles.safetyLabel}>{label}</Text>
      <Text style={styles.safetyValue}>{value}</Text>
    </View>
  );
}

function SafetyNote({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.safetyNote}>
      <Text style={styles.safetyLabel}>{label}</Text>
      <Text style={styles.safetyBody}>{value}</Text>
    </View>
  );
}

function getAdjustedSafetyText(safety: CanningSafety, altitudeFeet: number) {
  if (safety.processingMethod === "water_bath") {
    const adjustedTime = getWaterBathAdjustedTime(safety.baseProcessingTimeMinutes, altitudeFeet);
    return adjustedTime === null
      ? "No shelf-stable processing time is provided for this recipe."
      : `Adjusted processing time: ${adjustedTime} min at ${altitudeFeet} ft.`;
  }

  if (safety.processingMethod === "pressure_canning") {
    const weighted = getPressureCanningGuidance(altitudeFeet, "weighted");
    const dial = getPressureCanningGuidance(altitudeFeet, "dial");
    return `Pressure guidance at ${altitudeFeet} ft: weighted gauge ${weighted} lb, dial gauge ${dial} lb. Verify time and pressure with a tested source.`;
  }

  return "No altitude-adjusted shelf-stable processing applies to this method.";
}

function needsStrongSafetyWarning(safety: CanningSafety) {
  return (
    !safety.shelfStable ||
    safety.requiresRefrigeration ||
    safety.processingMethod === "not_shelf_stable" ||
    safety.processingMethod === "fermentation" ||
    safety.processingMethod === "refrigerator" ||
    safety.acidityLevel === "unknown"
  );
}

function AnimatedActionButton({ icon, label, onPress }: { icon: ReactNode; label: string; onPress: () => void }) {
  const scale = useRef(new Animated.Value(1)).current;
  const lift = useRef(new Animated.Value(0)).current;

  function handlePress() {
    Animated.parallel([
      Animated.sequence([
        Animated.timing(scale, { toValue: 0.94, duration: 70, useNativeDriver: true }),
        Animated.spring(scale, { toValue: 1, damping: 9, stiffness: 260, useNativeDriver: true })
      ]),
      Animated.sequence([
        Animated.timing(lift, { toValue: -4, duration: 110, useNativeDriver: true }),
        Animated.spring(lift, { toValue: 0, damping: 10, stiffness: 210, useNativeDriver: true })
      ])
    ]).start();
    onPress();
  }

  return (
    <Animated.View style={[styles.iconButtonWrap, { transform: [{ scale }, { translateY: lift }] }]}>
      <Pressable accessibilityRole="button" style={styles.iconButton} onPress={handlePress}>
        {icon}
        <Text style={styles.iconButtonText}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 18,
    paddingTop: 84,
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
    justifyContent: "flex-end",
    ...elevations.level2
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
    lineHeight: 50,
    paddingTop: 8,
    fontFamily: fonts.brand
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
    gap: 10,
    ...elevations.level1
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
  safetyPanel: {
    backgroundColor: colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    gap: 14,
    ...elevations.level1
  },
  safetyHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  disclaimer: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "700"
  },
  safetyBanner: {
    minHeight: 54,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(47,111,82,0.28)",
    backgroundColor: "rgba(220,232,208,0.52)",
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  strongSafetyBanner: {
    borderColor: "rgba(169,49,53,0.32)",
    backgroundColor: "rgba(169,49,53,0.08)"
  },
  safetyBannerText: {
    flex: 1,
    color: colors.ink,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "800"
  },
  safetyGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10
  },
  safetyMeta: {
    flexBasis: "47%",
    flexGrow: 1,
    borderRadius: 8,
    backgroundColor: colors.paper,
    padding: 12
  },
  safetyLabel: {
    color: colors.green,
    fontSize: 13,
    fontWeight: "900"
  },
  safetyValue: {
    color: colors.ink,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "800",
    marginTop: 3
  },
  altitudeRow: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12
  },
  altitudeText: {
    flex: 1
  },
  altitudeInput: {
    width: 96,
    minHeight: 48,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.cream,
    color: colors.ink,
    fontSize: 17,
    fontWeight: "800",
    textAlign: "center"
  },
  safetyNote: {
    gap: 4
  },
  safetyBody: {
    color: colors.ink,
    fontSize: 16,
    lineHeight: 23
  },
  iconButtonWrap: {
    flex: 1,
    ...elevations.level1
  },
  iconButton: {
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
  lockableContent: {
    position: "relative",
    gap: 18,
    overflow: "hidden",
    borderRadius: 8
  },
  detailLockOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    minHeight: 420,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,248,238,0.56)"
  },
  detailLockBadge: {
    minWidth: 172,
    minHeight: 132,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(216,154,43,0.5)",
    backgroundColor: "rgba(255,255,255,0.76)",
    ...elevations.level2
  },
  detailLockText: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: "900"
  },
  metaBox: {
    flexBasis: "47%",
    flexGrow: 1,
    backgroundColor: colors.leaf,
    borderRadius: 8,
    padding: 14,
    ...elevations.level1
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
    fontFamily: fonts.brand
  },
  panel: {
    backgroundColor: colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    gap: 10,
    ...elevations.level1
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
    padding: 14,
    ...elevations.level1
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
