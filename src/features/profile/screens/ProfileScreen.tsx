import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useAppStore } from "../../../store/app.store";
import { useAuthStore } from "../../auth/store";
import { AppText } from "../../../components/AppText";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";
import {
  ProfileAvatar,
  StatsGrid,
  SettingsSection,
  SettingsRow,
} from "../components";

const APP_VERSION = "1.0.0-beta";

export function ProfileScreen() {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const router = useRouter();
  const { user, stats } = useAppStore();
  const { logout } = useAuthStore();

  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);

  const handleLogout = () => {
    Alert.alert(
      "Sign Out",
      "Are you sure you want to sign out of ReviewMate AI?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign Out",
          style: "destructive",
          onPress: () => {
            logout();
            router.replace("/(auth)/login");
          },
        },
      ]
    );
  };

  const handlePlaceholder = (feature: string) => {
    Alert.alert(
      "Coming Soon",
      `${feature} will be available in a future update!`,
      [{ text: "OK" }]
    );
  };

  return (
    <View style={styles.root}>
      {/* ── Sticky top header ─────────────────────────────────────────────── */}
      <View style={styles.pageHeader}>
        <AppText variant="subtitle" style={styles.pageTitle}>
          Profile
        </AppText>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ── 1. Avatar + user info ──────────────────────────────────────── */}
        <ProfileAvatar
          name={user?.name ?? "Scholar User"}
          email={user?.email ?? "scholar@reviewmate.ai"}
          joinedAt={user?.createdAt ?? new Date()}
        />

        {/* ── 2. Study Statistics Grid ───────────────────────────────────── */}
        <View style={styles.sectionLabel}>
          <AppText variant="caption" color={colors.text.tertiary} style={styles.sectionLabelText}>
            LEARNING STATISTICS
          </AppText>
        </View>
        <StatsGrid
          totalCardsStudied={stats.totalCardsStudied}
          quizSessionsCount={stats.quizSessionsCount}
          averageQuizAccuracy={stats.averageQuizAccuracy}
          studyStreak={stats.studyStreak}
        />

        {/* ── 3. Preferences ─────────────────────────────────────────────── */}
        <SettingsSection title="Preferences">
          <SettingsRow
            emoji="🔔"
            label="Study Reminders"
            isToggle
            toggleValue={notifications}
            onToggle={setNotifications}
          />
          <SettingsRow
            emoji="🌓"
            label="Dark Mode"
            isToggle
            toggleValue={darkMode}
            onToggle={(val) => {
              setDarkMode(val);
              handlePlaceholder("Dark Mode");
            }}
            isLast
          />
        </SettingsSection>

        {/* ── 4. Account ─────────────────────────────────────────────────── */}
        <SettingsSection title="Account">
          <SettingsRow
            emoji="👤"
            label="Edit Profile"
            value="Coming soon"
            onPress={() => handlePlaceholder("Edit Profile")}
          />
          <SettingsRow
            emoji="📄"
            label="Document History"
            onPress={() => router.push("/(tabs)/reviewers?view=documents")}
            showChevron
          />
          <SettingsRow
            emoji="�"
            label="Change Password"
            value="Coming soon"
            onPress={() => handlePlaceholder("Change Password")}
          />
          <SettingsRow
            emoji="📧"
            label="Email Preferences"
            value="Coming soon"
            onPress={() => handlePlaceholder("Email Preferences")}
            isLast
          />
        </SettingsSection>

        {/* ── 5. App Information ─────────────────────────────────────────── */}
        <SettingsSection title="App Information">
          <SettingsRow
            emoji="📋"
            label="Privacy Policy"
            onPress={() => handlePlaceholder("Privacy Policy")}
            showChevron
          />
          <SettingsRow
            emoji="📜"
            label="Terms of Service"
            onPress={() => handlePlaceholder("Terms of Service")}
            showChevron
          />
          <SettingsRow
            emoji="⭐"
            label="Rate ReviewMate AI"
            onPress={() => handlePlaceholder("App Rating")}
            showChevron
          />
          <SettingsRow
            emoji="ℹ️"
            label="Version"
            value={APP_VERSION}
            showChevron={false}
            isLast
          />
        </SettingsSection>

        {/* ── 6. Logout ──────────────────────────────────────────────────── */}
        <SettingsSection title="Session">
          <SettingsRow
            emoji="🚪"
            label="Sign Out"
            onPress={handleLogout}
            isDestructive
            showChevron={false}
            isLast
          />
        </SettingsSection>

        <View style={styles.footer}>
          <AppText variant="caption" color={colors.text.tertiary} align="center">
            ReviewMate AI · v{APP_VERSION}
          </AppText>
          <AppText variant="caption" color={colors.text.tertiary} align="center">
            Built with ❤️ for scholars everywhere
          </AppText>
        </View>
      </ScrollView>
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.gray[50],
  },
  pageHeader: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xxl,
    paddingBottom: SPACING.lg,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  pageTitle: {
    fontWeight: "800",
    color: colors.text.primary,
  },
  scrollContent: {
    paddingBottom: SPACING.massive,
  },
  sectionLabel: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xs,
  },
  sectionLabelText: {
    fontWeight: "700",
    letterSpacing: 0.6,
    paddingLeft: SPACING.xs,
  },
  footer: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.xl,
    gap: SPACING.xs,
  },
});
