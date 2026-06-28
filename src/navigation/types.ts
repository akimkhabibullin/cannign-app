import { NavigatorScreenParams } from "@react-navigation/native";

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  RecipeDetail: { recipeId: string };
};

export type TabParamList = {
  Home: undefined;
  Recipes: undefined;
  Favorites: undefined;
  Shopping: undefined;
};
