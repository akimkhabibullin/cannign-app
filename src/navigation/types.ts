export type TabName = "Home" | "Recipes" | "Favorites" | "Shopping";

export type RootStackParamList = {
  Tabs: { screen?: TabName; recipeQuery?: string; requestKey?: number } | undefined;
  RecipeDetail: { recipeId: string };
  Account: undefined;
  Premium: undefined;
  About: undefined;
  FoodSafetyDisclaimer: undefined;
  TermsOfService: undefined;
  PrivacyPolicy: undefined;
  ContactSupport: undefined;
};

export type TabParamList = {
  Home: undefined;
  Recipes: undefined;
  Favorites: undefined;
  Shopping: undefined;
};
