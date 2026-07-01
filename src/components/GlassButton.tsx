import { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View, ViewStyle } from "react-native";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { colors } from "../theme/theme";

type Props = {
  label: string;
  icon?: ReactNode;
  selected?: boolean;
  onPress: () => void;
  style?: ViewStyle;
};

export function GlassButton({ label, icon, selected, onPress, style }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={() => {
        Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [styles.pressable, pressed && styles.pressed, style]}
    >
      <BlurView intensity={45} tint="light" style={styles.blur}>
        <View style={[styles.fill, selected && styles.selected]}>
          {icon}
          <Text style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
        </View>
      </BlurView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    minHeight: 48,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.18)"
  },
  pressed: {
    transform: [{ scale: 0.98 }]
  },
  blur: {
    borderRadius: 18,
    overflow: "hidden"
  },
  fill: {
    minHeight: 48,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
    borderWidth: 1,
    borderRadius: 18,
    overflow: "hidden",
    borderColor: "rgba(255,255,255,0.82)",
    backgroundColor: "rgba(255,255,255,0.36)"
  },
  selected: {
    backgroundColor: "rgba(169,49,53,0.12)",
    borderColor: "rgba(169,49,53,0.38)"
  },
  label: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: "700"
  },
  selectedLabel: {
    color: colors.berry
  }
});
