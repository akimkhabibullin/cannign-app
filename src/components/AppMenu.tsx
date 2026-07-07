import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useRef, useState } from "react";
import { Animated, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { RootStackParamList } from "../navigation/types";
import { colors, elevations, fonts } from "../theme/theme";

const menuItems = [
  { label: "Account", icon: "person-circle-outline", route: "Account" },
  { label: "Premium", icon: "sparkles-outline", route: "Premium" },
  { label: "About Zagotovki", icon: "information-circle-outline", route: "About" },
  { label: "Food Safety", icon: "warning-outline", route: "FoodSafetyDisclaimer" },
  { label: "Privacy Policy", icon: "shield-checkmark-outline", route: "PrivacyPolicy" },
  { label: "Terms of Service", icon: "document-text-outline", route: "TermsOfService" },
  { label: "Contact Support", icon: "mail-outline", route: "ContactSupport" }
] as const;

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export function AppMenu() {
  const navigation = useNavigation<Navigation>();
  const [visible, setVisible] = useState(false);
  const slide = useRef(new Animated.Value(320)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const iconScale = useRef(new Animated.Value(1)).current;

  function showMenu() {
    Haptics.selectionAsync();
    Animated.sequence([
      Animated.timing(iconScale, { toValue: 0.9, duration: 80, useNativeDriver: true }),
      Animated.spring(iconScale, { toValue: 1, useNativeDriver: true, damping: 12, stiffness: 220 })
    ]).start();
    setVisible(true);
    requestAnimationFrame(() => {
      Animated.parallel([
        Animated.timing(slide, {
          toValue: 0,
          duration: 240,
          useNativeDriver: true
        }),
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true
        })
      ]).start();
    });
  }

  function hideMenu(onFinished?: () => void) {
    Animated.parallel([
      Animated.timing(slide, {
        toValue: 320,
        duration: 220,
        useNativeDriver: true
      }),
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true
      })
    ]).start(({ finished }) => {
      if (finished) {
        setVisible(false);
        onFinished?.();
      }
    });
  }

  function openPage(routeName: keyof RootStackParamList) {
    hideMenu(() => {
      navigation.navigate(routeName as never);
    });
  }

  return (
    <>
      <Animated.View style={{ transform: [{ scale: iconScale }] }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Open menu" onPress={showMenu} style={styles.button}>
          <Ionicons name="person" size={25} color={colors.berry} />
        </Pressable>
      </Animated.View>
      <Modal transparent visible={visible} animationType="none" onRequestClose={() => hideMenu()}>
        <View style={styles.modal}>
          <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
            <Pressable accessibilityRole="button" accessibilityLabel="Close menu" style={styles.backdropPressable} onPress={() => hideMenu()} />
          </Animated.View>
          <Animated.View style={[styles.panelWrap, { transform: [{ translateX: slide }] }]}>
            <BlurView intensity={70} tint="light" style={styles.panel}>
              <View style={styles.panelHeader}>
                <View>
                  <Text style={styles.panelTitle}>Menu</Text>
                </View>
                <Pressable accessibilityRole="button" accessibilityLabel="Close menu" onPress={() => hideMenu()} style={styles.closeButton}>
                  <Ionicons name="close" size={24} color={colors.ink} />
                </Pressable>
              </View>
              <View style={styles.items}>
                {menuItems.map((item) => (
                  <Pressable
                    key={item.label}
                    accessibilityRole="button"
                    style={styles.item}
                    onPress={() => openPage(item.route)}
                  >
                    <Ionicons name={item.icon} size={23} color={colors.berry} />
                    <Text style={styles.itemText}>{item.label}</Text>
                    <Ionicons name="chevron-forward" size={20} color={colors.muted} />
                  </Pressable>
                ))}
              </View>
            </BlurView>
          </Animated.View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
    ...elevations.level2
  },
  modal: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "flex-end"
  },
  backdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(43,33,27,0.18)"
  },
  backdropPressable: {
    flex: 1
  },
  panelWrap: {
    width: 304,
    maxWidth: "86%",
    height: "100%"
  },
  panel: {
    flex: 1,
    paddingTop: 74,
    paddingHorizontal: 18,
    borderLeftWidth: 1,
    borderLeftColor: "rgba(255,255,255,0.72)",
    backgroundColor: "rgba(255,248,238,0.84)",
    ...elevations.level3
  },
  panelHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 22
  },
  panelTitle: {
    color: colors.ink,
    fontSize: 28,
    lineHeight: 42,
    paddingTop: 5,
    fontFamily: fonts.brand
  },
  closeButton: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.62)"
  },
  items: {
    gap: 10
  },
  item: {
    minHeight: 58,
    borderRadius: 8,
    paddingHorizontal: 14,
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    backgroundColor: "rgba(255,255,255,0.64)",
    borderWidth: 1,
    borderColor: "rgba(230,212,189,0.86)"
  },
  itemText: {
    flex: 1,
    color: colors.ink,
    fontSize: 17,
    fontWeight: "800"
  }
});
