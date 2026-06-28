import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Platform } from "react-native";
import { BlurView } from "expo-blur";
import { FavoritesScreen } from "../screens/FavoritesScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { RecipeDetailScreen } from "../screens/RecipeDetailScreen";
import { RecipeListScreen } from "../screens/RecipeListScreen";
import { ShoppingListScreen } from "../screens/ShoppingListScreen";
import { colors } from "../theme/theme";
import { RootStackParamList, TabParamList } from "./types";

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.berry,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          minHeight: 68,
          paddingTop: 8,
          paddingBottom: Platform.OS === "ios" ? 18 : 10,
          borderTopColor: "rgba(230,212,189,0.7)",
          backgroundColor: Platform.OS === "ios" ? "transparent" : colors.cream,
          position: "absolute"
        },
        tabBarBackground: () =>
          Platform.OS === "ios" ? <BlurView intensity={65} tint="light" style={{ flex: 1 }} /> : null,
        tabBarIcon: ({ color, size }) => {
          const icons = {
            Home: "home-outline",
            Recipes: "book-outline",
            Favorites: "heart-outline",
            Shopping: "basket-outline"
          } as const;
          return <Ionicons name={icons[route.name]} color={color} size={size} />;
        }
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Recipes" component={RecipeListScreen} />
      <Tab.Screen name="Favorites" component={FavoritesScreen} />
      <Tab.Screen name="Shopping" component={ShoppingListScreen} options={{ title: "List" }} />
    </Tab.Navigator>
  );
}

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
      <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
      <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} options={{ title: "Recipe" }} />
    </Stack.Navigator>
  );
}
