import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { colors, elevations } from "../theme/theme";

export function AccountScreen() {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.accountCard}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={58} color={colors.berry} />
        </View>
        <Text style={styles.title}>User</Text>
        <Text style={styles.subtitle}>Preserve notes, favorites, and shopping lists will live here.</Text>
      </View>
    </ScrollView>
  );
}

export function PremiumScreen() {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.panel}>
        <Ionicons name="sparkles-outline" size={34} color={colors.amber} />
        <Text style={styles.title}>Premium</Text>
        <Text style={styles.subtitle}>A simple one-time upgrade page will go here.</Text>
      </View>
    </ScrollView>
  );
}

export function HelpScreen() {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.panel}>
        <Ionicons name="help-circle-outline" size={34} color={colors.green} />
        <Text style={styles.title}>Help</Text>
        <Text style={styles.subtitle}>Basic support, preserving safety notes, and app questions will go here.</Text>
      </View>
    </ScrollView>
  );
}

export function SettingsScreen() {
  const [largeText, setLargeText] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [offline, setOffline] = useState(true);
  const [haptics, setHaptics] = useState(true);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.panel}>
        <Text style={styles.title}>Settings</Text>
        <SettingRow label="Larger text" value={largeText} onValueChange={setLargeText} />
        <SettingRow label="Dark mode" value={darkMode} onValueChange={setDarkMode} />
        <SettingRow label="Offline recipes" value={offline} onValueChange={setOffline} />
        <SettingRow label="Haptic taps" value={haptics} onValueChange={setHaptics} />
      </View>
    </ScrollView>
  );
}

function SettingRow({
  label,
  value,
  onValueChange
}: {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}) {
  return (
    <View style={styles.settingRow}>
      <Text style={styles.settingText}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: "#D8C7B3", true: "#9DC6AA" }}
        thumbColor={value ? colors.green : colors.white}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 18,
    paddingTop: 112,
    paddingBottom: 44,
    backgroundColor: colors.cream
  },
  accountCard: {
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    padding: 24,
    gap: 10,
    ...elevations.level1
  },
  avatar: {
    width: 112,
    height: 112,
    borderRadius: 56,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line
  },
  panel: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    padding: 20,
    gap: 16,
    ...elevations.level1
  },
  title: {
    color: colors.ink,
    fontSize: 30,
    lineHeight: 34,
    fontWeight: "900"
  },
  subtitle: {
    color: colors.muted,
    fontSize: 17,
    lineHeight: 24,
    textAlign: "center"
  },
  settingRow: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    borderTopWidth: 1,
    borderTopColor: colors.line
  },
  settingText: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: "800"
  }
});
