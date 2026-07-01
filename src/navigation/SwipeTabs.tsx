import { Ionicons } from "@expo/vector-icons";
import { useRoute } from "@react-navigation/native";
import { useEffect, useRef, useState } from "react";
import { Animated, Dimensions, PanResponder, Pressable, StyleSheet, Text, View } from "react-native";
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
  const initialScreen = (route.params as RootStackParamList["Tabs"])?.screen;
  const initialIndex = Math.max(0, tabs.findIndex((tab) => tab.name === initialScreen));
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const translateX = useRef(new Animated.Value(-initialIndex * width)).current;
  const indicatorX = useRef(new Animated.Value(initialIndex)).current;

  function animateTo(index: number) {
    const nextIndex = Math.max(0, Math.min(tabs.length - 1, index));
    setActiveIndex(nextIndex);
    Animated.parallel([
      Animated.spring(translateX, {
        toValue: -nextIndex * width,
        useNativeDriver: true,
        damping: 22,
        stiffness: 180,
        mass: 0.9
      }),
      Animated.spring(indicatorX, {
        toValue: nextIndex,
        useNativeDriver: true,
        damping: 20,
        stiffness: 190
      })
    ]).start();
  }

  useEffect(() => {
    if (initialScreen) {
      animateTo(initialIndex);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialScreen, initialIndex]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (event, gesture) => {
        const fromEdge = event.nativeEvent.pageX < 34 || event.nativeEvent.pageX > width - 34;
        const intentionalSwipe = Math.abs(gesture.dx) > 20 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.25;
        return fromEdge && intentionalSwipe;
      },
      onPanResponderMove: (_, gesture) => {
        const base = -activeIndex * width;
        const canMoveRight = activeIndex > 0 || gesture.dx < 0;
        const canMoveLeft = activeIndex < tabs.length - 1 || gesture.dx > 0;
        const resistance = canMoveRight && canMoveLeft ? 1 : 0.28;
        translateX.setValue(base + gesture.dx * resistance);
      },
      onPanResponderRelease: (_, gesture) => {
        const threshold = width * 0.18;
        if (gesture.dx < -threshold && activeIndex < tabs.length - 1) {
          animateTo(activeIndex + 1);
          return;
        }

        if (gesture.dx > threshold && activeIndex > 0) {
          animateTo(activeIndex - 1);
          return;
        }

        animateTo(activeIndex);
      }
    })
  ).current;

  const indicatorTranslate = indicatorX.interpolate({
    inputRange: tabs.map((_, index) => index),
    outputRange: tabs.map((_, index) => index * (width / tabs.length))
  });

  return (
    <View style={styles.shell} {...panResponder.panHandlers}>
      <Animated.View style={[styles.pages, { width: width * tabs.length, transform: [{ translateX }] }]}>
        <View style={[styles.page, { width }]}>
          <HomeScreen />
        </View>
        <View style={[styles.page, { width }]}>
          <RecipeListScreen />
        </View>
        <View style={[styles.page, { width }]}>
          <FavoritesScreen />
        </View>
        <View style={[styles.page, { width }]}>
          <ShoppingListScreen />
        </View>
      </Animated.View>
      <View style={styles.tabBar}>
        <Animated.View
          style={[
            styles.indicator,
            {
              width: width / tabs.length,
              transform: [{ translateX: indicatorTranslate }]
            }
          ]}
        />
        {tabs.map((tab, index) => {
          const active = index === activeIndex;
          return (
            <Pressable key={tab.name} accessibilityRole="button" onPress={() => animateTo(index)} style={styles.tab}>
              <Ionicons name={tab.icon} size={27} color={active ? colors.berry : colors.muted} />
              <Text style={[styles.tabLabel, active && styles.activeLabel]}>{tab.label}</Text>
            </Pressable>
          );
        })}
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
  tabBar: {
    minHeight: 82,
    paddingTop: 9,
    paddingBottom: 18,
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.cream,
    ...elevations.level2
  },
  indicator: {
    position: "absolute",
    top: 0,
    left: 0,
    height: 3,
    backgroundColor: colors.berry
  },
  tab: {
    flex: 1,
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    gap: 3
  },
  tabLabel: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "800"
  },
  activeLabel: {
    color: colors.berry
  }
});
