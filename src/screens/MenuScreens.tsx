import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useRef, useState } from "react";
import { Animated, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import * as AppleAuthentication from "expo-apple-authentication";
import Constants from "expo-constants";
import { supabase } from "../../supabase";
import { SUPPORT_EMAIL } from "../config/support";
import { RootStackParamList } from "../navigation/types";
import { getCurrentAuthId, requestAccountDeletion, saveUserProfile } from "../services/recipeService";
import { OnboardingData, useAppStore } from "../store/useAppStore";
import { colors, elevations, fonts } from "../theme/theme";

type Navigation = NativeStackNavigationProp<RootStackParamList>;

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
  const navigation = useNavigation<Navigation>();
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
  const premiumUnlocked = useAppStore((state) => state.premiumUnlocked);
  const isGuest = useAppStore((state) => state.isGuest);
  const updateAccountProfile = useAppStore((state) => state.updateAccountProfile);
  const redoOnboarding = useAppStore((state) => state.redoOnboarding);
  const [editing, setEditing] = useState<EditableField | null>(null);
  const [draftValue, setDraftValue] = useState("");
  const [draftList, setDraftList] = useState<string[]>([]);
  const [savingField, setSavingField] = useState<EditableField | null>(null);
  const [savedField, setSavedField] = useState<EditableField | null>(null);
  const [deleteRequestState, setDeleteRequestState] = useState<"idle" | "saving" | "sent" | "error">("idle");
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

  async function handleDeleteAccountRequest() {
    setDeleteRequestState("saving");

    try {
      const authId = await getCurrentAuthId();
      if (!authId) {
        throw new Error("No signed-in user.");
      }

      await requestAccountDeletion(authId, email);
      setDeleteRequestState("sent");
    } catch (error) {
      console.warn("Could not request account deletion", error);
      setDeleteRequestState("error");
    }
  }

  async function handleAppleAccountSignIn() {
    try {
      const available = await AppleAuthentication.isAvailableAsync();
      if (!available) {
        handleRedoOnboarding();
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
          console.warn("Apple account sign-in failed", error);
        }
      }

      const updatedProfile: Partial<OnboardingData> = {
        firstName: credential.fullName?.givenName ?? (firstName === "Guest" ? "" : firstName),
        lastName: credential.fullName?.familyName ?? lastName,
        email: credential.email ?? email,
        isGuest: false
      };

      updateAccountProfile(updatedProfile);

      const authId = await getCurrentAuthId();
      if (authId) {
        await saveUserProfile(authId, {
          first_name: updatedProfile.firstName,
          last_name: updatedProfile.lastName,
          family_name: updatedProfile.lastName,
          email: updatedProfile.email,
          onboarding_completed: true
        });
      }
    } catch (error) {
      console.warn("Could not complete Apple account sign-in", error);
    }
  }

  if (isGuest) {
    return (
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.guestAccountPanel}>
          <View style={styles.guestAccountIcon}>
            <Ionicons name="person" size={34} color={colors.berry} />
          </View>
          <Text style={styles.guestAccountTitle}>Create an account with us</Text>
          <Text style={styles.guestAccountSubtitle}>
            Save your profile, preferences, favorites, and shopping list across devices.
          </Text>
          <Pressable accessibilityRole="button" onPress={handleRedoOnboarding} style={styles.guestPrimaryButton}>
            <Text style={styles.guestPrimaryText}>Create an account with us!</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={handleAppleAccountSignIn} style={styles.guestAppleButton}>
            <Ionicons name="logo-apple" size={21} color={colors.white} />
            <Text style={styles.guestAppleText}>Login with Apple</Text>
          </Pressable>
        </View>
      </ScrollView>
    );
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

      <Pressable accessibilityRole="button" onPress={() => navigation.navigate("Premium")} style={styles.premiumSnippet}>
        <View style={styles.premiumIcon}>
          <Ionicons name={premiumUnlocked ? "sparkles" : "lock-closed"} size={20} color={colors.amber} />
        </View>
        <View style={styles.premiumSnippetText}>
          <Text style={styles.premiumSnippetTitle}>{premiumUnlocked ? "Premium active" : "Zagotovki Premium"}</Text>
          <Text style={styles.premiumSnippetSubtitle}>
            {premiumUnlocked ? "Premium recipes are unlocked." : "Unlock special preserves and seasonal recipe collections."}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.muted} />
      </Pressable>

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

      <Pressable accessibilityRole="button" onPress={handleRedoOnboarding} style={styles.resetButton}>
        <Ionicons name="refresh-outline" size={21} color={colors.berry} />
        <Text style={styles.resetButtonText}>Redo Onboarding</Text>
      </Pressable>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Zagotovki</Text>
        <AccountLink icon="information-circle-outline" label="About Zagotovki" onPress={() => navigation.navigate("About")} />
        <AccountLink icon="warning-outline" label="Food Safety" onPress={() => navigation.navigate("FoodSafetyDisclaimer")} />
        <AccountLink icon="shield-checkmark-outline" label="Privacy Policy" onPress={() => navigation.navigate("PrivacyPolicy")} />
        <AccountLink icon="document-text-outline" label="Terms of Service" onPress={() => navigation.navigate("TermsOfService")} />
        <AccountLink icon="mail-outline" label="Contact Support" onPress={() => navigation.navigate("ContactSupport")} />
      </View>

      <Pressable accessibilityRole="button" style={styles.plainActionButton}>
        <Ionicons name="download-outline" size={21} color={colors.ink} />
        <Text style={styles.plainActionText}>Contact support to export data</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        disabled={deleteRequestState === "saving" || deleteRequestState === "sent"}
        onPress={handleDeleteAccountRequest}
        style={[styles.dangerButton, deleteRequestState === "sent" && styles.deleteRequestedButton]}
      >
        <Ionicons
          name={deleteRequestState === "sent" ? "checkmark-circle-outline" : "trash-outline"}
          size={21}
          color={deleteRequestState === "sent" ? colors.green : colors.berry}
        />
        <Text style={[styles.dangerButtonText, deleteRequestState === "sent" && styles.deleteRequestedText]}>
          {deleteRequestState === "saving"
            ? "Sending request..."
            : deleteRequestState === "sent"
              ? "Deletion request sent"
              : deleteRequestState === "error"
                ? "Try delete account request again"
                : "Delete Account"}
        </Text>
      </Pressable>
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

export function AboutScreen() {
  const navigation = useNavigation<Navigation>();
  const appVersion = Constants.expoConfig?.version ?? "0.1.0";

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.aboutIntro}>
        <Text style={styles.title}>About Zagotovki</Text>
        <Text style={styles.aboutText}>
          Zagotovki helps preserve traditional Eastern European recipes while making home canning safer, easier, and more organized.
        </Text>
      </View>

      <View style={styles.section}>
        <AboutRow icon="phone-portrait-outline" label="App Version" value={appVersion} />
        <AboutAction icon="warning-outline" label="Food Safety Disclaimer" onPress={() => navigation.navigate("FoodSafetyDisclaimer")} />
        <AboutAction icon="mail-outline" label="Contact Support" onPress={() => navigation.navigate("ContactSupport")} />
        <AboutAction icon="shield-checkmark-outline" label="Privacy Policy" onPress={() => navigation.navigate("PrivacyPolicy")} />
        <AboutAction icon="document-text-outline" label="Terms of Service" onPress={() => navigation.navigate("TermsOfService")} />
        <AboutAction icon="star-outline" label="Rate Zagotovki" />
      </View>

      <Text style={styles.footerText}>Made with ❤️ for home preservers.</Text>
    </ScrollView>
  );
}

export function FoodSafetyDisclaimerScreen() {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.legalSection}>
        <LegalInlineSection
          title="Guidance Only"
          body="Zagotovki is provided for recipe organization, meal planning, shopping list preparation, and general educational guidance. The app is not a substitute for tested canning instructions, professional food safety advice, university extension guidance, or official preservation resources. Zagotovki does not guarantee that any recipe, processing method, ingredient ratio, jar size, processing time, pressure level, altitude adjustment, or storage instruction is safe for shelf-stable preservation."
        />
        <LegalInlineSection
          title="Verify Before Preserving"
          body="Before canning, preserving, fermenting, or storing any food, users should verify the recipe and process with trusted, tested canning authorities, such as university extension programs, official food preservation agencies, or reputable tested canning publications. Safe home canning depends on acidity, pH, ingredient ratios, jar size, headspace, processing method, processing time, altitude, pressure level, equipment condition, lid quality, storage conditions, and current food safety guidance."
        />
        <LegalInlineSection
          title="Do Not Modify Safety Factors"
          body="Do not modify vinegar, lemon juice, citric acid, salt, sugar, water ratio, produce quantity, processing method, processing time, pressure level, jar size, or headspace unless the change is supported by tested canning guidance. Small recipe changes can affect acidity, heat penetration, seal formation, and food safety."
        />
        <LegalInlineSection
          title="Processing Method Warning"
          body="Water bath canning is only appropriate for high-acid or properly acidified foods. Low-acid foods require pressure canning with tested instructions. Recipes marked as refrigerator, fermentation, freezer, not shelf-stable, or unknown acidity should not be treated as pantry-stable canned goods."
        />
        <LegalInlineSection
          title="Spoilage Warning"
          body="Discard preserved food if the jar is leaking, bulging, cracked, spurting liquid or foam, moldy, discolored, has an unusual odor, has a broken seal, or appears abnormal in any way. When in doubt, throw it out."
        />
        <LegalInlineSection
          title="User Responsibility"
          body="Users are solely responsible for verifying recipe safety, using proper equipment, following current tested guidance, and deciding whether preserved food is safe to prepare, store, gift, sell, or consume."
        />
      </View>
    </ScrollView>
  );
}

export function TermsOfServiceScreen() {
  return (
    <SingleCardLegalPage
      sections={[
        { title: "Acceptance of Terms", body: "By using Zagotovki, you agree to these terms." },
        { title: "Educational and Organizational Use", body: "Zagotovki is provided for recipe organization, education, planning, favorites, shopping lists, and related personal app features." },
        { title: "No Guarantee of Food Safety", body: "Zagotovki does not guarantee that any recipe, process, ingredient ratio, storage instruction, or preservation method is safe for preserving food." },
        { title: "User Responsibility", body: "Use of the app is at your own risk. You are responsible for verifying recipes, equipment, processing methods, altitude guidance, pressure levels, storage conditions, and current food safety guidance before preparing, preserving, storing, gifting, selling, or consuming food." },
        { title: "No Professional Advice", body: "The app does not provide medical, legal, emergency, professional, or credentialed food safety advice." },
        { title: "Limitation of Liability", body: "To the fullest extent permitted by law, Zagotovki and its developer are not liable for illness, injury, spoilage, property damage, financial loss, data loss, or damages caused by use of the app, reliance on recipes, recipe modifications, preservation errors, storage conditions, or third-party information." },
        { title: "Content Accuracy", body: "We try to present useful information, but app content may be incomplete, outdated, inaccurate, or unsuitable for your circumstances. Always verify food preservation instructions with trusted tested sources." },
        { title: "Premium Content / In-App Purchases", body: "Some recipes or features may be marked premium. Premium locks and purchase handling must be reviewed in the app before buying. Do not assume premium content is safer than free content." },
        { title: "Account Deletion", body: "Users can request account deletion and data removal by contacting support." },
        { title: "Intellectual Property", body: "The app design, text, and branding belong to Zagotovki unless otherwise noted." },
        { title: "Changes to Terms", body: "These terms may be updated as the app evolves." },
        { title: "Contact", body: `Questions can be sent through Contact Support or ${SUPPORT_EMAIL}.` }
      ]}
    />
  );
}

export function PrivacyPolicyScreen() {
  return (
    <SingleCardLegalPage
      sections={[
        {
          title: "Data Collected",
          body:
            "Zagotovki may collect name, email if provided, optional phone number if provided, preferences, altitude, unit preference, experience level, favorites, shopping list, premium status, anonymous user ID, and app settings."
        },
        { title: "How Data Is Used", body: "Data is used to operate the app, personalize recommendations, save favorites, maintain the shopping list, apply altitude and unit preferences, manage your account, provide support, and improve the app." },
        { title: "Data Storage", body: "App data may be stored locally on your device and in Supabase cloud storage." },
        { title: "Sign-In Methods", body: "The app may support anonymous guest mode, Sign in with Apple, and manually entered profile information." },
        { title: "Third-Party Services", body: "Zagotovki may use Supabase, Apple authentication, Apple in-app purchases if premium purchases are enabled, and notification services if notifications are enabled." },
        { title: "No Selling Personal Data", body: "Zagotovki does not sell personal data." },
        { title: "Deletion Requests", body: "Users can request deletion of their account data through Contact Support." },
        { title: "Children", body: "Zagotovki is not intended for children under 13." },
        { title: "Contact", body: `For privacy questions, contact ${SUPPORT_EMAIL}.` }
      ]}
    />
  );
}

export function ContactSupportScreen() {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.aboutIntro}>
        <Text style={styles.title}>Contact Support</Text>
        <Text style={styles.aboutText}>Need help with Zagotovki? Contact support by email.</Text>
      </View>
      <Pressable accessibilityRole="button" style={styles.supportButton}>
        <Ionicons name="mail-outline" size={21} color={colors.white} />
        <Text style={styles.supportButtonText}>{SUPPORT_EMAIL}</Text>
      </Pressable>
    </ScrollView>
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

function AboutRow({
  icon,
  label,
  value
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.aboutRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={19} color={colors.berry} />
      </View>
      <Text style={styles.aboutLabel}>{label}</Text>
      <Text style={styles.aboutValue}>{value}</Text>
    </View>
  );
}

function AboutAction({
  icon,
  label,
  onPress
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress?: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.aboutRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={19} color={colors.berry} />
      </View>
      <Text style={styles.aboutLabel}>{label}</Text>
      <Ionicons name="chevron-forward" size={19} color={colors.muted} />
    </Pressable>
  );
}

function AccountLink({
  icon,
  label,
  onPress
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.accountLinkRow}>
      <Ionicons name={icon} size={18} color={colors.berry} />
      <Text style={styles.accountLinkText}>{label}</Text>
      <Ionicons name="chevron-forward" size={17} color={colors.muted} />
    </Pressable>
  );
}

function LegalPage({ title, sections }: { title: string; sections: Array<{ title: string; body: string }> }) {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.aboutIntro}>
        <Text style={styles.title}>{title}</Text>
      </View>
      <View style={styles.legalStack}>
        {sections.map((section) => (
          <View key={section.title} style={styles.legalSection}>
            <Text style={styles.legalTitle}>{section.title}</Text>
            <Text style={styles.legalBody}>{section.body}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function SingleCardLegalPage({ sections }: { sections: Array<{ title: string; body: string }> }) {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.legalSection}>
        {sections.map((section) => (
          <LegalInlineSection key={section.title} title={section.title} body={section.body} />
        ))}
      </View>
    </ScrollView>
  );
}

function LegalInlineSection({ title, body }: { title: string; body: string }) {
  return (
    <View style={styles.legalInlineSection}>
      <Text style={styles.legalTitle}>{title}</Text>
      <Text style={styles.legalBody}>{body}</Text>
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
  premiumSnippet: {
    minHeight: 82,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(216,154,43,0.46)",
    backgroundColor: "#FFF0D1",
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    ...elevations.level1
  },
  premiumIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "rgba(216,154,43,0.32)"
  },
  premiumSnippetText: {
    flex: 1,
    minWidth: 0
  },
  premiumSnippetTitle: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: "900"
  },
  premiumSnippetSubtitle: {
    marginTop: 4,
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700"
  },
  aboutIntro: {
    gap: 14,
    paddingHorizontal: 2,
    paddingBottom: 18
  },
  aboutText: {
    color: colors.muted,
    fontSize: 18,
    lineHeight: 27
  },
  legalStack: {
    gap: 12
  },
  legalSection: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    padding: 16,
    gap: 8,
    ...elevations.level1
  },
  legalTitle: {
    color: colors.ink,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "900"
  },
  legalInlineSection: {
    gap: 6,
    marginBottom: 16
  },
  legalBody: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: 24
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
  aboutRow: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: colors.line
  },
  aboutLabel: {
    flex: 1,
    color: colors.ink,
    fontSize: 16,
    fontWeight: "800"
  },
  aboutValue: {
    color: colors.muted,
    fontSize: 16,
    fontWeight: "800"
  },
  accountLinkRow: {
    minHeight: 38,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingVertical: 3
  },
  accountLinkText: {
    flex: 1,
    color: colors.ink,
    fontSize: 15,
    fontWeight: "600"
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
  },
  plainActionButton: {
    minHeight: 54,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.white
  },
  plainActionText: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: "900"
  },
  dangerButton: {
    minHeight: 54,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(169,49,53,0.34)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "rgba(169,49,53,0.08)"
  },
  deleteRequestedButton: {
    borderColor: "rgba(47,111,82,0.34)",
    backgroundColor: "rgba(47,111,82,0.08)"
  },
  dangerButtonText: {
    color: colors.berry,
    fontSize: 17,
    fontWeight: "900"
  },
  deleteRequestedText: {
    color: colors.green
  },
  guestAccountPanel: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    padding: 20,
    gap: 14,
    alignItems: "center",
    ...elevations.level1
  },
  guestAccountIcon: {
    width: 74,
    height: 74,
    borderRadius: 37,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
    marginBottom: 2
  },
  guestAccountTitle: {
    color: colors.ink,
    fontSize: 29,
    lineHeight: 43,
    paddingTop: 5,
    fontFamily: fonts.brand,
    textAlign: "center"
  },
  guestAccountSubtitle: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: 23,
    textAlign: "center",
    marginBottom: 4
  },
  guestPrimaryButton: {
    width: "100%",
    minHeight: 54,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.berry
  },
  guestPrimaryText: {
    color: colors.white,
    fontSize: 17,
    fontWeight: "900"
  },
  guestAppleButton: {
    width: "100%",
    minHeight: 54,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 9,
    backgroundColor: colors.ink
  },
  guestAppleText: {
    color: colors.white,
    fontSize: 17,
    fontWeight: "900"
  },
  supportButton: {
    minHeight: 54,
    borderRadius: 8,
    backgroundColor: colors.berry,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8
  },
  supportButtonText: {
    color: colors.white,
    fontSize: 17,
    fontWeight: "900"
  },
  footerText: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
    marginTop: 28
  }
});
