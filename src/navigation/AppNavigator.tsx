import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Platform } from "react-native";
import { AccountScreen, HelpScreen, PremiumScreen, SettingsScreen } from "../screens/MenuScreens";
import { RecipeDetailScreen } from "../screens/RecipeDetailScreen";
import { SwipeTabs } from "./SwipeTabs";
import { colors } from "../theme/theme";
import { RootStackParamList } from "./types";

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerLargeTitle: true,
        headerTintColor: colors.berry,
        headerTransparent: Platform.OS === "ios",
        headerBlurEffect: "regular",
        contentStyle: { backgroundColor: colors.cream }
      }}
    >
      <Stack.Screen name="Tabs" component={SwipeTabs} options={{ headerShown: false }} />
      <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} options={{ title: "Recipe" }} />
      <Stack.Screen name="Account" component={AccountScreen} options={{ title: "Account" }} />
      <Stack.Screen name="Premium" component={PremiumScreen} options={{ title: "Premium" }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: "Settings" }} />
      <Stack.Screen name="Help" component={HelpScreen} options={{ title: "Help" }} />
    </Stack.Navigator>
  );
}
