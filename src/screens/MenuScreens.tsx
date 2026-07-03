import { Ionicons } from "@expo/vector-icons";
import { useRef, useState } from "react";
import { Animated, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { getCurrentAuthId, saveUserProfile } from "../services/recipeService";
import { OnboardingData, useAppStore } from "../store/useAppStore";
import { colors, elevations, fonts } from "../theme/theme";

type EditableField = keyof Pick<
  OnboardingData,
  | "firstName"
  | "lastName"
  | "email"
  | "phone"
  | "units"
  | "altitudeFeet"
  | "experienceLevel"
  | "notificationsEnabled"
  | "favoriteCategories"
  | "recommendationPreferences"
>;

const preserveTypes = [
  "Varenie",
  "Jam",
  "Pickles",
  "Compote",
  "Ferments",
  "Sauces",
  "Lecho",
  "Adjika",
  "Mushrooms",
  "Salads",
  "Tomatoes",
  "Cucumbers"
];

const recipeStyles = [
  "Beginner friendly",
  "Traditional",
  "Quick batches",
  "Low sugar",
  "Winter pantry",
  "Family recipes",
  "Premium recipes"
];

export function AccountScreen() {
  const firstName = useAppStore((state) => state.firstName);
  const lastName = useAppStore((state) => state.lastName);
  const email = useAppStore((state) => state.email);
  const phone = useAppStore((state) => state.phone);
  const units = useAppStore((state) => state.units);
  const altitudeFeet = useAppStore((state) => state.altitudeFeet);
  const experienceLevel = useAppStore((state) => state.experienceLevel);
  const favoriteCategories = useAppStore((state) => state.favoriteCategories);
  const recommendationPreferences = useAppStore((state) => state.recommendationPreferences);
  const notificationsEnabled = useAppStore((state) => state.notificationsEnabled);
  const updateAccountProfile = useAppStore((state) => state.updateAccountProfile);
  const [editing, setEditing] = useState<EditableField | null>(null);
  const [draftValue, setDraftValue] = useState("");
  const [draftList, setDraftList] = useState<string[]>([]);
  const [savingField, setSavingField] = useState<EditableField | null>(null);
  const [savedField, setSavedField] = useState<EditableField | null>(null);
  const checkScale = useRef(new Animated.Value(0)).current;
  const name = [firstName, lastName].filter(Boolean).join(" ") || "User";
  const initials = getInitials(firstName, lastName);

  function beginEdit(field: EditableField, value: string | number | boolean | string[]) {
    setEditing(field);
    if (Array.isArray(value)) {
      setDraftList(value);
      return;
    }
    setDraftValue(String(value));
  }

  async function saveField(field: EditableField, value: Partial<OnboardingData>) {
    setSavingField(field);
    updateAccountProfile(value);

    try {
      const authId = await getCurrentAuthId();
      if (authId) {
        await saveUserProfile(authId, toUserProfilePayload(value));
      }
      animateSaved(field);
    } catch (error) {
      console.warn("Could not sync account update", error);
    } finally {
      setSavingField(null);
      setEditing(null);
    }
  }

  function animateSaved(field: EditableField) {
    setSavedField(field);
    checkScale.setValue(0);
    Animated.sequence([
      Animated.spring(checkScale, { toValue: 1, damping: 7, stiffness: 240, useNativeDriver: true }),
      Animated.delay(900),
      Animated.timing(checkScale, { toValue: 0, duration: 160, useNativeDriver: true })
    ]).start(() => setSavedField(null));
  }

  function saveTextField(field: Extract<EditableField, "firstName" | "lastName" | "email" | "phone">) {
    void saveField(field, { [field]: draftValue } as Partial<OnboardingData>);
  }

  function saveAltitude() {
    void saveField("altitudeFeet", { altitudeFeet: Number(draftValue.replace(/[^0-9]/g, "")) || 0 });
  }

  function saveList(field: Extract<EditableField, "favoriteCategories" | "recommendationPreferences">) {
    void saveField(field, { [field]: draftList } as Partial<OnboardingData>);
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={styles.profileText}>
          <Text numberOfLines={1} style={styles.profileName}>{name}</Text>
          <Text numberOfLines={1} style={styles.profileSubtext}>{email || phone || "Guest profile"}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        <EditableInfoRow
          icon="person-outline"
          label="First name"
          value={firstName || "Not set"}
          field="firstName"
          editing={editing}
          draftValue={draftValue}
          saving={savingField === "firstName"}
          saved={savedField === "firstName"}
          checkScale={checkScale}
          onEdit={() => beginEdit("firstName", firstName)}
          onDraftChange={setDraftValue}
          onSave={() => saveTextField("firstName")}
        />
        <EditableInfoRow
          icon="person-outline"
          label="Last name"
          value={lastName || "Not set"}
          field="lastName"
          editing={editing}
          draftValue={draftValue}
          saving={savingField === "lastName"}
          saved={savedField === "lastName"}
          checkScale={checkScale}
          onEdit={() => beginEdit("lastName", lastName)}
          onDraftChange={setDraftValue}
          onSave={() => saveTextField("lastName")}
        />
        <EditableInfoRow
          icon="mail-outline"
          label="Email"
          value={email || "Not set"}
          field="email"
          editing={editing}
          draftValue={draftValue}
          saving={savingField === "email"}
          saved={savedField === "email"}
          checkScale={checkScale}
          keyboardType="email-address"
          onEdit={() => beginEdit("email", email)}
          onDraftChange={setDraftValue}
          onSave={() => saveTextField("email")}
        />
        <EditableInfoRow
          icon="call-outline"
          label="Phone"
          value={phone || "Optional"}
          field="phone"
          editing={editing}
          draftValue={draftValue}
          saving={savingField === "phone"}
          saved={savedField === "phone"}
          checkScale={checkScale}
          keyboardType="phone-pad"
          onEdit={() => beginEdit("phone", phone)}
          onDraftChange={setDraftValue}
          onSave={() => saveTextField("phone")}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preserving Setup</Text>
        <OptionInfoRow
          icon="scale-outline"
          label="Units"
          value={labelize(units)}
          field="units"
          options={["metric", "imperial"]}
          editing={editing}
          saving={savingField === "units"}
          saved={savedField === "units"}
          checkScale={checkScale}
          onEdit={() => beginEdit("units", units)}
          onSave={(value) => void saveField("units", { units: value as OnboardingData["units"] })}
        />
        <EditableInfoRow
          icon="trail-sign-outline"
          label="Altitude"
          value={`${altitudeFeet.toLocaleString()} ft`}
          field="altitudeFeet"
          editing={editing}
          draftValue={draftValue}
          saving={savingField === "altitudeFeet"}
          saved={savedField === "altitudeFeet"}
          checkScale={checkScale}
          keyboardType="number-pad"
          onEdit={() => beginEdit("altitudeFeet", altitudeFeet)}
          onDraftChange={setDraftValue}
          onSave={saveAltitude}
        />
        <OptionInfoRow
          icon="ribbon-outline"
          label="Experience"
          value={labelize(experienceLevel)}
          field="experienceLevel"
          options={["beginner", "intermediate", "advanced"]}
          editing={editing}
          saving={savingField === "experienceLevel"}
          saved={savedField === "experienceLevel"}
          checkScale={checkScale}
          onEdit={() => beginEdit("experienceLevel", experienceLevel)}
          onSave={(value) =>
            void saveField("experienceLevel", { experienceLevel: value as OnboardingData["experienceLevel"] })
          }
        />
        <OptionInfoRow
          icon="notifications-outline"
          label="Notifications"
          value={notificationsEnabled ? "On" : "Off"}
          field="notificationsEnabled"
          options={["on", "off"]}
          editing={editing}
          saving={savingField === "notificationsEnabled"}
          saved={savedField === "notificationsEnabled"}
          checkScale={checkScale}
          onEdit={() => beginEdit("notificationsEnabled", notificationsEnabled ? "on" : "off")}
          onSave={(value) => void saveField("notificationsEnabled", { notificationsEnabled: value === "on" })}
        />
      </View>

      <View style={styles.section}>
        <SectionHeader
          title="Favorite Preserve Types"
          editing={editing === "favoriteCategories"}
          saving={savingField === "favoriteCategories"}
          saved={savedField === "favoriteCategories"}
          checkScale={checkScale}
          onEdit={() => beginEdit("favoriteCategories", favoriteCategories)}
          onSave={() => saveList("favoriteCategories")}
        />
        <ChipCloud
          values={editing === "favoriteCategories" ? draftList : favoriteCategories}
          emptyText="No favorites selected yet"
          options={editing === "favoriteCategories" ? preserveTypes : undefined}
          onToggle={(value) => setDraftList((items) => toggleValue(items, value))}
        />
      </View>

      <View style={styles.section}>
        <SectionHeader
          title="Recipe Style"
          editing={editing === "recommendationPreferences"}
          saving={savingField === "recommendationPreferences"}
          saved={savedField === "recommendationPreferences"}
          checkScale={checkScale}
          onEdit={() => beginEdit("recommendationPreferences", recommendationPreferences)}
          onSave={() => saveList("recommendationPreferences")}
        />
        <ChipCloud
          values={editing === "recommendationPreferences" ? draftList : recommendationPreferences}
          emptyText="No recommendation styles selected yet"
          options={editing === "recommendationPreferences" ? recipeStyles : undefined}
          onToggle={(value) => setDraftList((items) => toggleValue(items, value))}
        />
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
  const redoOnboarding = useAppStore((state) => state.redoOnboarding);

  async function handleRedoOnboarding() {
    try {
      const authId = await getCurrentAuthId();
      if (authId) {
        await saveUserProfile(authId, { onboarding_completed: false });
      }
    } catch (error) {
      console.warn("Could not sync onboarding reset", error);
    } finally {
      redoOnboarding();
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.panel}>
        <Text style={styles.title}>Settings</Text>
        <SettingRow label="Larger text" value={largeText} onValueChange={setLargeText} />
        <SettingRow label="Dark mode" value={darkMode} onValueChange={setDarkMode} />
        <SettingRow label="Offline recipes" value={offline} onValueChange={setOffline} />
        <SettingRow label="Haptic taps" value={haptics} onValueChange={setHaptics} />
        <Pressable accessibilityRole="button" onPress={handleRedoOnboarding} style={styles.resetButton}>
          <Ionicons name="refresh-outline" size={21} color={colors.berry} />
          <Text style={styles.resetButtonText}>Redo Onboarding</Text>
        </Pressable>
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

function EditableInfoRow({
  icon,
  label,
  value,
  field,
  editing,
  draftValue,
  saving,
  saved,
  checkScale,
  keyboardType = "default",
  onEdit,
  onDraftChange,
  onSave
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  field: EditableField;
  editing: EditableField | null;
  draftValue: string;
  saving: boolean;
  saved: boolean;
  checkScale: Animated.Value;
  keyboardType?: "default" | "email-address" | "phone-pad" | "number-pad";
  onEdit: () => void;
  onDraftChange: (value: string) => void;
  onSave: () => void;
}) {
  const isEditing = editing === field;

  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={19} color={colors.berry} />
      </View>
      <Text style={styles.infoLabel}>{label}</Text>
      {isEditing ? (
        <TextInput
          value={draftValue}
          onChangeText={onDraftChange}
          keyboardType={keyboardType}
          autoCapitalize={keyboardType === "email-address" ? "none" : "words"}
          style={styles.inlineInput}
        />
      ) : (
        <Text numberOfLines={1} style={styles.infoValue}>{value}</Text>
      )}
      <EditControl editing={isEditing} saving={saving} saved={saved} checkScale={checkScale} onEdit={onEdit} onSave={onSave} />
    </View>
  );
}

function OptionInfoRow({
  icon,
  label,
  value,
  field,
  options,
  editing,
  saving,
  saved,
  checkScale,
  onEdit,
  onSave
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  field: EditableField;
  options: string[];
  editing: EditableField | null;
  saving: boolean;
  saved: boolean;
  checkScale: Animated.Value;
  onEdit: () => void;
  onSave: (value: string) => void;
}) {
  const isEditing = editing === field;

  return (
    <View style={[styles.infoRow, isEditing && styles.optionRow]}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={19} color={colors.berry} />
      </View>
      <Text style={styles.infoLabel}>{label}</Text>
      {isEditing ? (
        <View style={styles.inlineOptions}>
          {options.map((option) => (
            <Pressable key={option} accessibilityRole="button" onPress={() => onSave(option)} style={styles.smallOption}>
              <Text style={styles.smallOptionText}>{labelize(option)}</Text>
            </Pressable>
          ))}
        </View>
      ) : (
        <Text numberOfLines={1} style={styles.infoValue}>{value}</Text>
      )}
      {!isEditing ? (
        <EditControl editing={false} saving={saving} saved={saved} checkScale={checkScale} onEdit={onEdit} onSave={() => undefined} />
      ) : null}
      {saved ? <SavedCheck checkScale={checkScale} /> : null}
    </View>
  );
}

function SectionHeader({
  title,
  editing,
  saving,
  saved,
  checkScale,
  onEdit,
  onSave
}: {
  title: string;
  editing: boolean;
  saving: boolean;
  saved: boolean;
  checkScale: Animated.Value;
  onEdit: () => void;
  onSave: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <EditControl editing={editing} saving={saving} saved={saved} checkScale={checkScale} onEdit={onEdit} onSave={onSave} />
    </View>
  );
}

function EditControl({
  editing,
  saving,
  saved,
  checkScale,
  onEdit,
  onSave
}: {
  editing: boolean;
  saving: boolean;
  saved: boolean;
  checkScale: Animated.Value;
  onEdit: () => void;
  onSave: () => void;
}) {
  if (saved) {
    return <SavedCheck checkScale={checkScale} />;
  }

  return (
    <Pressable accessibilityRole="button" disabled={saving} onPress={editing ? onSave : onEdit} style={styles.editButton}>
      <Ionicons name={editing ? "checkmark" : "create-outline"} size={18} color={editing ? colors.green : colors.berry} />
      <Text style={[styles.editText, editing && styles.saveText]}>{saving ? "Saving" : editing ? "Save" : "Edit"}</Text>
    </Pressable>
  );
}

function SavedCheck({ checkScale }: { checkScale: Animated.Value }) {
  return (
    <Animated.View style={[styles.savedCheck, { transform: [{ scale: checkScale }] }]}>
      <Ionicons name="checkmark" size={17} color={colors.white} />
    </Animated.View>
  );
}

function ChipCloud({
  values,
  emptyText,
  options,
  onToggle
}: {
  values: string[];
  emptyText: string;
  options?: string[];
  onToggle?: (value: string) => void;
}) {
  if (options) {
    return (
      <View style={styles.chipCloud}>
        {options.map((value) => {
          const active = values.includes(value);
          return (
            <Pressable
              key={value}
              accessibilityRole="checkbox"
              onPress={() => onToggle?.(value)}
              style={[styles.chip, active && styles.activeChip]}
            >
              <Text style={[styles.chipText, active && styles.activeChipText]}>{value}</Text>
            </Pressable>
          );
        })}
      </View>
    );
  }

  if (values.length === 0) {
    return <Text style={styles.emptyText}>{emptyText}</Text>;
  }

  return (
    <View style={styles.chipCloud}>
      {values.map((value) => (
        <View key={value} style={styles.chip}>
          <Text style={styles.chipText}>{value}</Text>
        </View>
      ))}
    </View>
  );
}

function toggleValue(values: string[], value: string) {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

function toUserProfilePayload(data: Partial<OnboardingData>) {
  return {
    first_name: data.firstName,
    last_name: data.lastName,
    family_name: data.lastName,
    email: data.email,
    phone: data.phone,
    units: data.units,
    altitude_feet: data.altitudeFeet,
    experience_level: data.experienceLevel,
    skill_level: data.experienceLevel,
    favorite_categories: data.favoriteCategories,
    recommendation_preferences: data.recommendationPreferences,
    notifications_enabled: data.notificationsEnabled
  };
}

function getInitials(firstName: string, lastName: string) {
  const first = firstName.trim()[0];
  const last = lastName.trim()[0];
  return `${first ?? "U"}${last ?? ""}`.toUpperCase();
}

function labelize(value: string) {
  return value
    .split("_")
    .join(" ")
    .split(" ")
    .map((word) => word[0]?.toUpperCase() + word.slice(1))
    .join(" ");
}

const styles = StyleSheet.create({
  content: {
    padding: 18,
    paddingTop: 166,
    paddingBottom: 44,
    gap: 14,
    backgroundColor: colors.cream
  },
  profileHeader: {
    minHeight: 142,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    paddingVertical: 24,
    gap: 14,
    ...elevations.level1
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
    marginVertical: 8
  },
  avatarText: {
    color: colors.berry,
    fontSize: 25,
    fontWeight: "900"
  },
  profileText: {
    flex: 1,
    minWidth: 0
  },
  profileName: {
    color: colors.ink,
    fontSize: 28,
    lineHeight: 54,
    paddingTop: 10,
    fontFamily: fonts.brand
  },
  profileSubtext: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: 22,
    marginTop: 3
  },
  section: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    padding: 14,
    gap: 4,
    ...elevations.level1
  },
  sectionTitle: {
    color: colors.ink,
    fontSize: 18,
    lineHeight: 31,
    paddingTop: 4,
    fontFamily: fonts.brand,
    marginBottom: 6
  },
  sectionHeader: {
    minHeight: 38,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10
  },
  infoRow: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: colors.line
  },
  optionRow: {
    alignItems: "flex-start",
    paddingVertical: 10
  },
  infoIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.paper
  },
  infoLabel: {
    width: 88,
    color: colors.muted,
    fontSize: 15,
    fontWeight: "700"
  },
  infoValue: {
    flex: 1,
    color: colors.ink,
    fontSize: 15,
    fontWeight: "900",
    textAlign: "right"
  },
  inlineInput: {
    flex: 1,
    minHeight: 38,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.cream,
    color: colors.ink,
    fontSize: 15,
    fontWeight: "800",
    paddingHorizontal: 10
  },
  editButton: {
    minHeight: 36,
    minWidth: 68,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    backgroundColor: colors.white
  },
  editText: {
    color: colors.berry,
    fontSize: 13,
    fontWeight: "900"
  },
  saveText: {
    color: colors.green
  },
  savedCheck: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.green
  },
  inlineOptions: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  smallOption: {
    minHeight: 34,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.paper,
    paddingHorizontal: 10,
    alignItems: "center",
    justifyContent: "center"
  },
  smallOptionText: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: "900"
  },
  chipCloud: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingTop: 3
  },
  chip: {
    minHeight: 34,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.paper,
    paddingHorizontal: 11,
    alignItems: "center",
    justifyContent: "center"
  },
  chipText: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: "800"
  },
  activeChip: {
    borderColor: colors.berry,
    backgroundColor: colors.berry
  },
  activeChipText: {
    color: colors.white
  },
  emptyText: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: 23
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
    lineHeight: 44,
    paddingTop: 6,
    fontFamily: fonts.brand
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
  },
  resetButton: {
    minHeight: 54,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.paper
  },
  resetButtonText: {
    color: colors.berry,
    fontSize: 17,
    fontWeight: "900"
  }
});
