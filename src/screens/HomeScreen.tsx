import { ScrollView, StyleSheet, Text, View } from "react-native";
import { AppMenu } from "../components/AppMenu";
import { useAppStore } from "../store/useAppStore";
import { colors, fonts } from "../theme/theme";

export function HomeScreen() {
  const greeting = getGreeting();
  const firstName = useAppStore((state) => state.firstName);
  const displayName = firstName.trim() || "User";

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.greetingBlock}>
          <Text style={styles.greeting}>{greeting}, {displayName}</Text>
        </View>
        <AppMenu />
      </View>
    </ScrollView>
  );
}

function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 12) {
    return "Good morning";
  }

  if (hour < 17) {
    return "Good afternoon";
  }

  return "Good evening";
}

const styles = StyleSheet.create({
  content: {
    padding: 18,
    paddingBottom: 120,
    backgroundColor: colors.cream
  },
  header: {
    paddingTop: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14
  },
  greetingBlock: {
    flex: 1
  },
  greeting: {
    color: colors.ink,
    fontSize: 28,
    lineHeight: 42,
    paddingTop: 6,
    fontFamily: fonts.brand
  }
});
