import React from "react";
import {
  StyleSheet,
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ViewStyle,
  StatusBar,
  StyleProp,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SPACING } from "../constants";
import { useAppStyles, useThemeColors, ThemeColors } from "../constants/colors";
interface ScreenContainerProps {
  children: React.ReactNode;
  scrollable?: boolean;
  safe?: boolean;
  keyboardAvoiding?: boolean;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
}

export function ScreenContainer({
  children,
  scrollable = false,
  safe = true,
  keyboardAvoiding = true,
  style,
  contentContainerStyle,
}: ScreenContainerProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  
  const ContainerView = safe ? SafeAreaView : View;

  const innerContent = scrollable ? (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, styles.padding, contentContainerStyle]}>
      {children}
    </View>
  );

  const wrapper = keyboardAvoiding ? (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.flex}
    >
      {innerContent}
    </KeyboardAvoidingView>
  ) : (
    innerContent
  );

  return (
    <ContainerView style={[styles.container, style]}>
      <StatusBar barStyle={colors.text.primary === "#FFFFFF" ? "light-content" : "dark-content"} backgroundColor={colors.gray[50]} />
      {wrapper}
    </ContainerView>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray[50],
  },
  flex: {
    flex: 1,
  },
  padding: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.xl,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.xl,
  },
});
