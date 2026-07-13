import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Pressable, StyleSheet } from "react-native";
import * as Haptics from "expo-haptics";
import { RootStackParamList } from "../navigation/types";
import { colors, elevations } from "../theme/theme";

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export function AppMenu() {
  const navigation = useNavigation<Navigation>();

  function openAccount() {
    void Haptics.selectionAsync();
    navigation.navigate("Account");
  }

  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Open account" onPress={openAccount} style={styles.button}>
      <Ionicons name="person" size={25} color={colors.berry} />
    </Pressable>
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
  }
});
