import "react-native-gesture-handler";
import { NavigationContainer } from "@react-navigation/native";
import { useFonts } from "expo-font";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { AppNavigator } from "./src/navigation/AppNavigator";
import { OnboardingFlow } from "./src/screens/OnboardingFlow";
import { useAppStore } from "./src/store/useAppStore";
import { useRecipeStore } from "./src/store/useRecipeStore";
import { colors, navigationTheme } from "./src/theme/theme";

export default function App() {
  const [fontsLoaded] = useFonts({
    "PlaywriteDEGrund-Regular": require("./assets/fonts/PlaywriteDEGrund-Regular.ttf")
  });
  const hasHydrated = useAppStore((state) => state.hasHydrated);
  const onboardingCompleted = useAppStore((state) => state.onboardingCompleted);
  const loadRecipes = useRecipeStore((state) => state.loadRecipes);

  useEffect(() => {
    void loadRecipes();
  }, [loadRecipes]);

  if (!hasHydrated || !fontsLoaded) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.cream }}>
        <ActivityIndicator color={colors.berry} />
      </View>
    );
  }

  if (!onboardingCompleted) {
    return (
      <>
        <StatusBar style="dark" />
        <OnboardingFlow />
      </>
    );
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <StatusBar style="dark" />
      <AppNavigator />
    </NavigationContainer>
  );
}
