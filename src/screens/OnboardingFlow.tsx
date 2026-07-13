import { Ionicons } from "@expo/vector-icons";
import * as AppleAuthentication from "expo-apple-authentication";
import * as Notifications from "expo-notifications";
import { Dispatch, SetStateAction, useMemo, useRef, useState } from "react";
import { Animated, Image, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { supabase } from "../../supabase";
import { ensureAnonymousSession, getCurrentAuthId, saveUserProfile } from "../services/recipeService";
import { OnboardingData, useAppStore } from "../store/useAppStore";
import { colors, elevations, fonts } from "../theme/theme";

type Flow = "welcome" | "manual" | "personalize";
type ContactMethod = "email" | "phone";
type AltitudeUnit = "feet" | "meters";
type ManualPageId = "name" | "contact";
type PersonalizationPageId =
  | "units"
  | "altitude"
  | "experience"
  | "favorites"
  | "recommendations"
  | "notifications"
  | "premium";
type PageId = ManualPageId | PersonalizationPageId;

const altitudeHelpUrl = "https://www.whatismyelevation.com/";

const favoriteOptions = [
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

const recommendationOptions = [
  "Beginner friendly",
  "Traditional",
  "Quick batches",
  "Low sugar",
  "Winter pantry",
  "Family recipes",
  "Premium recipes"
];

const manualPages = [
  { id: "name", title: "What is your name?" },
  { id: "contact", title: "What's the best way to reach you?" }
] as const;

const personalizationPages = [
  { id: "units", title: "Preferred units" },
  { id: "altitude", title: "What is your altitude?", helper: "Used to adjust safe processing times." },
  { id: "experience", title: "What is your canning experience?" },
  { id: "favorites", title: "Favorite preserve types" },
  { id: "recommendations", title: "Recommended recipe style" },
  {
    id: "notifications",
    title: "Notifications",
    helper: "Get recipe timers, safety reminders, and seasonal recipe suggestions."
  },
  { id: "premium", title: "Premium" }
] as const;

export function OnboardingFlow() {
  const existing = useAppStore();
  const saveOnboarding = useAppStore((state) => state.saveOnboarding);
  const [flow, setFlow] = useState<Flow>("welcome");
  const [index, setIndex] = useState(0);
  const [usesManualPath, setUsesManualPath] = useState(false);
  const [saving, setSaving] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [contactMethod, setContactMethod] = useState<ContactMethod>("email");
  const [altitudeUnit, setAltitudeUnit] = useState<AltitudeUnit>("feet");
  const progress = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const [draft, setDraft] = useState<OnboardingData>({
    firstName: existing.firstName,
    lastName: existing.lastName,
    email: existing.email,
    phone: existing.phone,
    units: existing.units,
    altitudeFeet: existing.altitudeFeet,
    experienceLevel: existing.experienceLevel,
    favoriteCategories: existing.favoriteCategories,
    recommendationPreferences: existing.recommendationPreferences,
    notificationsEnabled: existing.notificationsEnabled,
    safetyAcknowledged: existing.safetyAcknowledged
  });

  const pages = useMemo(() => (flow === "manual" ? manualPages : personalizationPages), [flow]);
  const currentPage = flow === "welcome" ? null : pages[index];
  function animateProgress(nextValue: number) {
    Animated.timing(progress, {
      toValue: nextValue,
      duration: 260,
      useNativeDriver: false
    }).start();
  }

  function getProgress(nextFlow: Flow, nextIndex: number, manualPath: boolean) {
    if (nextFlow === "welcome") {
      return 0;
    }

    if (!manualPath) {
      return nextFlow === "personalize" ? (nextIndex + 1) / personalizationPages.length : 0;
    }

    const total = manualPages.length + personalizationPages.length;
    const completedIndex = nextFlow === "manual" ? nextIndex + 1 : manualPages.length + nextIndex + 1;
    return completedIndex / total;
  }

  function transitionTo(nextFlow: Flow, nextIndex: number, direction: 1 | -1, manualPath = usesManualPath) {
    const width = direction * -36;
    Animated.parallel([
      Animated.timing(slide, { toValue: width, duration: 150, useNativeDriver: true }),
      Animated.timing(fade, { toValue: 0, duration: 120, useNativeDriver: true })
    ]).start(() => {
      setFlow(nextFlow);
      setIndex(nextIndex);
      slide.setValue(-width);
      animateProgress(getProgress(nextFlow, nextIndex, manualPath));
      Animated.parallel([
        Animated.timing(slide, { toValue: 0, duration: 210, useNativeDriver: true }),
        Animated.timing(fade, { toValue: 1, duration: 190, useNativeDriver: true })
      ]).start();
    });
  }

  async function handleApple() {
    try {
      const available = await AppleAuthentication.isAvailableAsync();
      if (!available) {
        await continueWithoutAppleSession();
        setUsesManualPath(false);
        transitionTo("personalize", 0, 1, false);
        return;
      }

      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL
        ]
      });

      if (credential.identityToken) {
        const { error } = await supabase.auth.signInWithIdToken({ provider: "apple", token: credential.identityToken });
        if (error) {
          console.warn("Apple Supabase sign-in failed", error);
        }
      }

      setDraft((state) => ({
        ...state,
        firstName: credential.fullName?.givenName ?? state.firstName,
        lastName: credential.fullName?.familyName ?? state.lastName,
        email: credential.email ?? state.email
      }));
      setUsesManualPath(false);
      transitionTo("personalize", 0, 1, false);
    } catch {
      await continueWithoutAppleSession();
      setUsesManualPath(false);
      transitionTo("personalize", 0, 1, false);
    }
  }

  async function continueWithoutAppleSession() {
    try {
      await ensureAnonymousSession();
    } catch (error) {
      console.warn("Anonymous fallback failed", error);
    }
  }

  async function handleGuest() {
    const guestData: OnboardingData = {
      ...draft,
      firstName: draft.firstName.trim() || "Guest",
      lastName: draft.lastName.trim(),
      email: draft.email.trim(),
      phone: draft.phone.trim(),
      altitudeFeet: Math.max(0, Math.round(draft.altitudeFeet)),
      safetyAcknowledged: draft.safetyAcknowledged,
      isGuest: true
    };

    saveOnboarding(guestData);
    void syncGuestProfile(guestData);
  }

  async function syncGuestProfile(guestData: OnboardingData) {
    try {
      const session = await ensureAnonymousSession();
      const authId = (await getCurrentAuthId()) ?? session?.user.id;

      if (!authId) {
        return;
      }

      await saveUserProfile(authId, {
        first_name: guestData.firstName,
        last_name: guestData.lastName,
        family_name: guestData.lastName,
        email: guestData.email,
        phone: guestData.phone,
        units: guestData.units,
        altitude_feet: guestData.altitudeFeet,
        experience_level: guestData.experienceLevel,
        skill_level: guestData.experienceLevel,
        favorite_categories: guestData.favoriteCategories,
        recommendation_preferences: guestData.recommendationPreferences,
        notifications_enabled: guestData.notificationsEnabled,
        safety_acknowledged: guestData.safetyAcknowledged,
        safety_acknowledged_at: guestData.safetyAcknowledged ? new Date().toISOString() : null,
        onboarding_completed: true
      });
    } catch (error) {
      console.warn("Could not sync guest profile", error);
    }
  }

  async function handleContinue() {
    setSyncError(null);

    if (flow === "manual" && index < manualPages.length - 1) {
      transitionTo("manual", index + 1, 1);
      return;
    }

    if (flow === "manual") {
      transitionTo("personalize", 0, 1, true);
      return;
    }

    if (flow === "personalize" && index < personalizationPages.length - 1) {
      transitionTo("personalize", index + 1, 1);
      return;
    }

    await finishOnboarding();
  }

  function handleBack() {
    if (flow === "welcome") {
      return;
    }

    if (flow === "personalize" && index === 0) {
      transitionTo("welcome", 0, -1);
      return;
    }

    if (index > 0) {
      transitionTo(flow, index - 1, -1);
      return;
    }

    transitionTo("welcome", 0, -1);
  }

  async function requestNotifications() {
    const result = await Notifications.requestPermissionsAsync();
    setDraft((state) => ({ ...state, notificationsEnabled: result.granted }));
  }

  async function finishOnboarding() {
    setSaving(true);
    setSyncError(null);
    const finalData = {
      ...draft,
      altitudeFeet: Math.max(0, Math.round(draft.altitudeFeet))
    };

    try {
      const session = await ensureAnonymousSession();
      const authId = (await getCurrentAuthId()) ?? session?.user.id;

      if (!authId) {
        throw new Error("Could not create a Supabase auth session.");
      }

      await saveUserProfile(authId, {
        first_name: finalData.firstName,
        last_name: finalData.lastName,
        family_name: finalData.lastName,
        email: finalData.email,
        phone: finalData.phone,
        units: finalData.units,
        altitude_feet: finalData.altitudeFeet,
        experience_level: finalData.experienceLevel,
        skill_level: finalData.experienceLevel,
        favorite_categories: finalData.favoriteCategories,
        recommendation_preferences: finalData.recommendationPreferences,
        notifications_enabled: finalData.notificationsEnabled,
        safety_acknowledged: finalData.safetyAcknowledged,
        safety_acknowledged_at: finalData.safetyAcknowledged ? new Date().toISOString() : null,
        onboarding_completed: true
      });

      saveOnboarding(finalData);
    } catch (error) {
      console.warn("Could not sync onboarding profile", error);
      setSyncError("We could not create your account in Supabase. Check your connection and make sure the latest migrations are applied, then try again.");
    } finally {
      setSaving(false);
    }
  }

  if (flow === "welcome") {
    return (
      <View style={styles.shell}>
        <ScrollView contentContainerStyle={styles.welcomeContent}>
          <Animated.View style={[styles.animatedPage, { opacity: fade, transform: [{ translateX: slide }] }]}>
            <Image source={require("../../assets/images/zagotovki-logo.png")} resizeMode="contain" style={styles.logo} />
            <Text style={styles.welcomeTitle}>Welcome to Zagotovki</Text>
            <Text style={styles.subtitle}>Preserve family recipes, plan your jars, and discover Eastern European classics.</Text>
            <View style={styles.buttonGroup}>
              <PrimaryButton
                label="Create an account with us!"
                onPress={() => {
                  setUsesManualPath(true);
                  transitionTo("manual", 0, 1, true);
                }}
              />
              <PrimaryButton label="Continue with Apple" icon="logo-apple" variant="black" onPress={handleApple} />
              <GuestLink label="Continue as guest" onPress={handleGuest} />
            </View>
          </Animated.View>
        </ScrollView>
        <BottomProgress progress={progress} />
      </View>
    );
  }

  if (!currentPage) {
    return null;
  }

  return (
    <View style={styles.shell}>
      <Pressable accessibilityRole="button" onPress={handleBack} style={styles.backButton}>
        <Text style={styles.backText}>{"< Back"}</Text>
      </Pressable>

      <ScrollView contentContainerStyle={styles.content}>
        <Animated.View style={[styles.animatedPage, { opacity: fade, transform: [{ translateX: slide }] }]}>
          <View style={styles.questionBlock}>
            <Text style={styles.title}>{currentPage.title}</Text>
            {"helper" in currentPage && currentPage.helper ? <Text style={styles.helper}>{currentPage.helper}</Text> : null}
          </View>

          <View style={styles.panel}>
            {renderPage(
              currentPage.id,
              draft,
              setDraft,
              contactMethod,
              setContactMethod,
              altitudeUnit,
              setAltitudeUnit,
              requestNotifications
            )}
          </View>
          <PrimaryButton
            label={saving ? "Saving..." : currentPage.id === "premium" ? "Finish" : "Continue"}
            disabled={saving || !canContinue(currentPage.id, draft, contactMethod)}
            onPress={handleContinue}
          />
          {syncError ? <Text style={styles.syncError}>{syncError}</Text> : null}
        </Animated.View>
      </ScrollView>
      <BottomProgress progress={progress} />
    </View>
  );
}

function renderPage(
  id: PageId,
  draft: OnboardingData,
  setDraft: Dispatch<SetStateAction<OnboardingData>>,
  contactMethod: ContactMethod,
  setContactMethod: (method: ContactMethod) => void,
  altitudeUnit: AltitudeUnit,
  setAltitudeUnit: (unit: AltitudeUnit) => void,
  requestNotifications: () => Promise<void>
) {
  if (id === "name") {
    return (
      <View style={styles.nameRow}>
        <TextInput
          accessibilityLabel="First name"
          placeholder="First"
          placeholderTextColor={colors.muted}
          value={draft.firstName}
          onChangeText={(value) => setDraft((state) => ({ ...state, firstName: value }))}
          style={[styles.input, styles.nameInput]}
        />
        <TextInput
          accessibilityLabel="Last name"
          placeholder="Last"
          placeholderTextColor={colors.muted}
          value={draft.lastName}
          onChangeText={(value) => setDraft((state) => ({ ...state, lastName: value }))}
          style={[styles.input, styles.nameInput]}
        />
      </View>
    );
  }

  if (id === "contact") {
    return (
      <View style={styles.buttonGroup}>
        <ChoiceGroup options={["email", "phone"]} selected={[contactMethod]} onToggle={(value) => setContactMethod(value as ContactMethod)} />
        <TextInput
          accessibilityLabel={contactMethod === "email" ? "Email" : "Phone"}
          placeholder={contactMethod === "email" ? "Email" : "Phone"}
          placeholderTextColor={colors.muted}
          autoCapitalize="none"
          keyboardType={contactMethod === "email" ? "email-address" : "phone-pad"}
          value={contactMethod === "email" ? draft.email : draft.phone}
          onChangeText={(value) =>
            setDraft((state) => ({
              ...state,
              [contactMethod]: value
            }))
          }
          style={styles.input}
        />
      </View>
    );
  }

  if (id === "units") {
    return <ChoiceGroup options={["metric", "imperial"]} selected={[draft.units]} onToggle={(value) => setDraft((state) => ({ ...state, units: value as OnboardingData["units"] }))} />;
  }

  if (id === "altitude") {
    const altitudeValue =
      altitudeUnit === "feet" ? String(draft.altitudeFeet) : String(Math.round(draft.altitudeFeet / 3.28084));

    return (
      <View style={styles.buttonGroup}>
        <ChoiceGroup
          options={["feet", "meters"]}
          selected={[altitudeUnit]}
          onToggle={(value) => setAltitudeUnit(value as AltitudeUnit)}
        />
        <TextInput
          accessibilityLabel={`Altitude in ${altitudeUnit}`}
          keyboardType="number-pad"
          value={altitudeValue}
          onChangeText={(value) => {
            const numericValue = Number(value.replace(/[^0-9]/g, "")) || 0;
            const altitudeFeet = altitudeUnit === "feet" ? numericValue : Math.round(numericValue * 3.28084);
            setDraft((state) => ({ ...state, altitudeFeet }));
          }}
          style={styles.input}
        />
        <Pressable accessibilityRole="link" onPress={() => Linking.openURL(altitudeHelpUrl)}>
          <Text style={styles.linkText}>Not sure how to check? Click over here.</Text>
        </Pressable>
      </View>
    );
  }

  if (id === "experience") {
    return (
      <ChoiceGroup
        options={["beginner", "intermediate", "advanced"]}
        selected={[draft.experienceLevel]}
        onToggle={(value) => setDraft((state) => ({ ...state, experienceLevel: value as OnboardingData["experienceLevel"] }))}
      />
    );
  }

  if (id === "favorites") {
    return <ChoiceGroup options={favoriteOptions} selected={draft.favoriteCategories} multi onToggle={(value) => toggleArray(setDraft, "favoriteCategories", value)} />;
  }

  if (id === "recommendations") {
    return (
      <ChoiceGroup
        options={recommendationOptions}
        selected={draft.recommendationPreferences}
        multi
        onToggle={(value) => toggleArray(setDraft, "recommendationPreferences", value)}
      />
    );
  }

  if (id === "notifications") {
    return (
      <View style={styles.buttonGroup}>
        <SecondaryButton label={draft.notificationsEnabled ? "Notifications allowed" : "Allow notifications"} onPress={requestNotifications} />
        <SecondaryButton label="Not now" onPress={() => setDraft((state) => ({ ...state, notificationsEnabled: false }))} />
      </View>
    );
  }

  return (
    <View style={styles.buttonGroup}>
      <View style={styles.premiumPlaceholder}>
        <Ionicons name="sparkles-outline" size={34} color={colors.amber} />
        <Text style={styles.premiumText}>Premium</Text>
      </View>
      <Pressable
        accessibilityRole="checkbox"
        onPress={() => setDraft((state) => ({ ...state, safetyAcknowledged: !state.safetyAcknowledged }))}
        style={styles.acknowledgementRow}
      >
        <View style={[styles.checkbox, draft.safetyAcknowledged && styles.checkboxChecked]}>
          {draft.safetyAcknowledged ? <Ionicons name="checkmark" size={17} color={colors.white} /> : null}
        </View>
        <Text style={styles.acknowledgementText}>
          I understand Zagotovki is for guidance only and I should verify canning safety with trusted tested sources before preserving food.
        </Text>
      </Pressable>
    </View>
  );
}

function toggleArray(
  setDraft: Dispatch<SetStateAction<OnboardingData>>,
  key: "favoriteCategories" | "recommendationPreferences",
  value: string
) {
  setDraft((state) => ({
    ...state,
    [key]: state[key].includes(value) ? state[key].filter((item) => item !== value) : [...state[key], value]
  }));
}

function canContinue(id: PageId, draft: OnboardingData, contactMethod: ContactMethod) {
  if (id === "name") {
    return draft.firstName.trim().length > 0 && draft.lastName.trim().length > 0;
  }

  if (id === "contact") {
    const value = contactMethod === "email" ? draft.email : draft.phone;
    return value.trim().length > 0;
  }

  if (id === "premium") {
    return draft.safetyAcknowledged;
  }

  return true;
}

function ChoiceGroup({
  options,
  selected,
  multi,
  onToggle
}: {
  options: string[];
  selected: string[];
  multi?: boolean;
  onToggle: (value: string) => void;
}) {
  return (
    <View style={styles.choiceWrap}>
      {options.map((option) => {
        const active = selected.includes(option);
        return (
          <Pressable
            key={option}
            accessibilityRole={multi ? "checkbox" : "radio"}
            onPress={() => onToggle(option)}
            style={[styles.choice, active && styles.choiceActive]}
          >
            <Text style={[styles.choiceText, active && styles.choiceTextActive]}>{labelize(option)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function BottomProgress({ progress }: { progress: Animated.Value }) {
  const width = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"]
  });

  return (
    <View style={styles.bottomProgressWrap}>
      <View style={styles.bottomProgressTrack}>
        <Animated.View style={[styles.bottomProgressFill, { width }]} />
      </View>
    </View>
  );
}

function PrimaryButton({
  label,
  icon,
  variant = "berry",
  disabled,
  onPress
}: {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  variant?: "berry" | "black";
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[styles.primaryButton, variant === "black" && styles.blackButton, disabled && styles.disabled]}
    >
      {icon ? <Ionicons name={icon} size={21} color={colors.white} /> : null}
      <Text style={styles.primaryText}>{label}</Text>
    </Pressable>
  );
}

function SecondaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.secondaryButton}>
      <Text style={styles.secondaryText}>{label}</Text>
    </Pressable>
  );
}

function GuestLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.guestLink}>
      <Text style={styles.guestLinkText}>{label}</Text>
    </Pressable>
  );
}

function labelize(value: string) {
  return value
    .split(" ")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    backgroundColor: colors.cream
  },
  welcomeContent: {
    flexGrow: 1,
    padding: 18,
    paddingTop: 96,
    paddingBottom: 58,
    justifyContent: "center",
    backgroundColor: colors.cream
  },
  content: {
    flexGrow: 1,
    padding: 18,
    paddingTop: 112,
    paddingBottom: 72,
    backgroundColor: colors.cream
  },
  animatedPage: {
    gap: 22
  },
  questionBlock: {
    minHeight: 152,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8
  },
  backButton: {
    position: "absolute",
    top: 58,
    left: 18,
    zIndex: 3,
    minHeight: 44,
    justifyContent: "center"
  },
  backText: {
    color: colors.berry,
    fontSize: 18,
    fontWeight: "900"
  },
  panel: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    padding: 20,
    gap: 18,
    ...elevations.level1
  },
  welcomeTitle: {
    color: colors.ink,
    fontSize: 38,
    lineHeight: 43,
    fontFamily: fonts.brand,
    textAlign: "center"
  },
  title: {
    color: colors.ink,
    fontSize: 31,
    lineHeight: 52,
    paddingTop: 10,
    fontFamily: fonts.brand,
    textAlign: "center"
  },
  logo: {
    width: 118,
    height: 118,
    alignSelf: "center"
  },
  subtitle: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: 23,
    textAlign: "center"
  },
  helper: {
    color: colors.muted,
    fontSize: 17,
    lineHeight: 24,
    marginTop: 8,
    textAlign: "center"
  },
  nameRow: {
    flexDirection: "row",
    gap: 10
  },
  nameInput: {
    flex: 1
  },
  input: {
    minHeight: 54,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.cream,
    color: colors.ink,
    fontSize: 18,
    paddingHorizontal: 14
  },
  linkText: {
    color: colors.berry,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "900",
    textAlign: "center"
  },
  buttonGroup: {
    gap: 12
  },
  primaryButton: {
    minHeight: 54,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 9,
    backgroundColor: colors.berry
  },
  blackButton: {
    backgroundColor: colors.ink
  },
  secondaryButton: {
    minHeight: 54,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white
  },
  disabled: {
    opacity: 0.45
  },
  primaryText: {
    color: colors.white,
    fontSize: 17,
    fontWeight: "900"
  },
  secondaryText: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: "900"
  },
  guestLink: {
    minHeight: 34,
    alignItems: "center",
    justifyContent: "center"
  },
  guestLinkText: {
    color: colors.muted,
    fontSize: 15,
    fontWeight: "800"
  },
  choiceWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10
  },
  choice: {
    minHeight: 46,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center"
  },
  choiceActive: {
    borderColor: colors.berry,
    backgroundColor: colors.paper
  },
  choiceText: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: "800"
  },
  choiceTextActive: {
    color: colors.berry
  },
  premiumPlaceholder: {
    minHeight: 140,
    alignItems: "center",
    justifyContent: "center",
    gap: 10
  },
  premiumText: {
    color: colors.ink,
    fontSize: 26,
    fontWeight: "900"
  },
  acknowledgementRow: {
    minHeight: 58,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.cream,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white
  },
  checkboxChecked: {
    borderColor: colors.berry,
    backgroundColor: colors.berry
  },
  acknowledgementText: {
    flex: 1,
    color: colors.ink,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "800"
  },
  syncError: {
    color: colors.berry,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "800",
    textAlign: "center"
  },
  bottomProgressWrap: {
    position: "absolute",
    left: 18,
    right: 18,
    bottom: 42,
    height: 9,
    borderRadius: 5,
    backgroundColor: "rgba(230, 212, 189, 0.28)",
    overflow: "hidden"
  },
  bottomProgressTrack: {
    flex: 1,
    backgroundColor: "rgba(255, 255, 255, 0.14)"
  },
  bottomProgressFill: {
    height: 9,
    borderRadius: 5,
    backgroundColor: "rgba(169, 49, 53, 0.56)"
  }
});
