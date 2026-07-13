import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Platform } from "react-native";
import {
  AboutScreen,
  AccountScreen,
  ContactSupportScreen,
  FoodSafetyDisclaimerScreen,
  PremiumScreen,
  PrivacyPolicyScreen,
  TermsOfServiceScreen
} from "../screens/MenuScreens";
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
      <Stack.Screen name="Account" component={AccountScreen} options={{ title: "Account", headerBackTitle: "Back" }} />
      <Stack.Screen name="Premium" component={PremiumScreen} options={{ title: "Premium" }} />
      <Stack.Screen name="About" component={AboutScreen} options={{ title: "About Zagotovki" }} />
      <Stack.Screen name="FoodSafetyDisclaimer" component={FoodSafetyDisclaimerScreen} options={{ title: "Food Safety" }} />
      <Stack.Screen name="TermsOfService" component={TermsOfServiceScreen} options={{ title: "Terms" }} />
      <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} options={{ title: "Privacy" }} />
      <Stack.Screen name="ContactSupport" component={ContactSupportScreen} options={{ title: "Support" }} />
    </Stack.Navigator>
  );
}
