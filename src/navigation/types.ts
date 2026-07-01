export type TabName = "Home" | "Recipes" | "Favorites" | "Shopping";

export type RootStackParamList = {
  Tabs: { screen?: TabName } | undefined;
  RecipeDetail: { recipeId: string };
  Account: undefined;
  Premium: undefined;
  Settings: undefined;
  Help: undefined;
};

export type TabParamList = {
  Home: undefined;
  Recipes: undefined;
  Favorites: undefined;
  Shopping: undefined;
};
