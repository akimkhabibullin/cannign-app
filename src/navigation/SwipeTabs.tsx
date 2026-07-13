import { Ionicons } from "@expo/vector-icons";
import { useRoute } from "@react-navigation/native";
import { BlurView } from "expo-blur";
import { useEffect, useRef, useState } from "react";
import { Animated, Dimensions, PanResponder, Pressable, StyleSheet, View } from "react-native";
import { FavoritesScreen } from "../screens/FavoritesScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { RecipeListScreen } from "../screens/RecipeListScreen";
import { ShoppingListScreen } from "../screens/ShoppingListScreen";
import { colors, elevations } from "../theme/theme";
import { RootStackParamList, TabName } from "./types";

const tabs: Array<{ name: TabName; label: string; icon: keyof typeof Ionicons.glyphMap }> = [
  { name: "Home", label: "Home", icon: "home-outline" },
  { name: "Recipes", label: "Recipes", icon: "book-outline" },
  { name: "Favorites", label: "Favorites", icon: "heart-outline" },
  { name: "Shopping", label: "List", icon: "basket-outline" }
];

export function SwipeTabs() {
  const route = useRoute();
  const width = Dimensions.get("window").width;
  const routeParams = route.params as RootStackParamList["Tabs"];
  const initialScreen = routeParams?.screen;
  const initialIndex = Math.max(0, tabs.findIndex((tab) => tab.name === initialScreen));
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const activeIndexRef = useRef(initialIndex);
  const translateX = useRef(new Animated.Value(-initialIndex * width)).current;

  function animateTo(index: number) {
    const nextIndex = Math.max(0, Math.min(tabs.length - 1, index));
    activeIndexRef.current = nextIndex;
    setActiveIndex(nextIndex);
    Animated.spring(translateX, {
      toValue: -nextIndex * width,
      useNativeDriver: true,
      damping: 22,
      stiffness: 180,
      mass: 0.9
    }).start();
  }

  useEffect(() => {
    if (initialScreen) {
      animateTo(initialIndex);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialScreen, initialIndex, routeParams?.requestKey]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (event, gesture) => {
        const fromEdge = event.nativeEvent.pageX < 34 || event.nativeEvent.pageX > width - 34;
        const intentionalSwipe = Math.abs(gesture.dx) > 20 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.25;
        return fromEdge && intentionalSwipe;
      },
      onPanResponderMove: (_, gesture) => {
        const currentIndex = activeIndexRef.current;
        const base = -currentIndex * width;
        const canMoveRight = currentIndex > 0 || gesture.dx < 0;
        const canMoveLeft = currentIndex < tabs.length - 1 || gesture.dx > 0;
        const resistance = canMoveRight && canMoveLeft ? 1 : 0.28;
        translateX.setValue(base + gesture.dx * resistance);
      },
      onPanResponderRelease: (_, gesture) => {
        const currentIndex = activeIndexRef.current;
        const threshold = width * 0.18;
        if (gesture.dx < -threshold && currentIndex < tabs.length - 1) {
          animateTo(currentIndex + 1);
          return;
        }

        if (gesture.dx > threshold && currentIndex > 0) {
          animateTo(currentIndex - 1);
          return;
        }

        animateTo(currentIndex);
      }
    })
  ).current;

  return (
    <View style={styles.shell} {...panResponder.panHandlers}>
      <Animated.View style={[styles.pages, { width: width * tabs.length, transform: [{ translateX }] }]}>
        <View style={[styles.page, { width }]}>
          <HomeScreen />
        </View>
        <View style={[styles.page, { width }]}>
          <RecipeListScreen initialQuery={routeParams?.recipeQuery} requestKey={routeParams?.requestKey} />
        </View>
        <View style={[styles.page, { width }]}>
          <FavoritesScreen />
        </View>
        <View style={[styles.page, { width }]}>
          <ShoppingListScreen />
        </View>
      </Animated.View>
      <View style={styles.tabBarWrap}>
        <BlurView intensity={88} tint="light" style={styles.tabBar}>
          {tabs.map((tab, index) => {
            const active = index === activeIndex;
            return (
              <Pressable key={tab.name} accessibilityRole="button" onPress={() => animateTo(index)} style={styles.tab}>
                <View style={[styles.iconBubble, active && styles.activeIconBubble]}>
                  <Ionicons name={tab.icon} size={26} color={colors.ink} />
                </View>
              </Pressable>
            );
          })}
        </BlurView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    overflow: "hidden",
    backgroundColor: colors.cream
  },
  pages: {
    flex: 1,
    flexDirection: "row"
  },
  page: {
    flex: 0,
    overflow: "hidden"
  },
  tabBarWrap: {
    position: "absolute",
    left: 28,
    right: 28,
    bottom: 24,
    borderRadius: 28,
    overflow: "hidden",
    ...elevations.level3
  },
  tabBar: {
    minHeight: 64,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: "row",
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.42)",
    backgroundColor: "rgba(255,255,255,0.08)"
  },
  tab: {
    flex: 1,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center"
  },
  iconBubble: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center"
  },
  activeIconBubble: {
    backgroundColor: "rgba(255,255,255,0.18)"
  }
});
