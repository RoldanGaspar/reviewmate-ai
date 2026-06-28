import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Animated, StyleSheet, TouchableOpacity, View, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { SPACING } from "../constants";
import { useAppStyles, useThemeColors, ThemeColors } from "../constants/colors";
import { AppText } from "./AppText";
import { ProcessingState } from "../features/reviewer/services/asyncJobTypes";

interface ProcessingOverlayProps {
  state: ProcessingState;
  onCancel?: () => void;
  onRetry?: () => void;
  title?: string;
  steps?: Array<{ icon: any; label: string }>;
}

const DEFAULT_STEPS = [
  { icon: "cloud-upload", label: "Connecting to service..." },
  { icon: "analytics", label: "Processing your request..." },
  { icon: "document-text", label: "Generating content..." },
  { icon: "checkmark-circle", label: "Finalizing results..." },
];

export function ProcessingOverlay({
  state,
  onCancel,
  onRetry,
  title,
  steps = DEFAULT_STEPS,
}: ProcessingOverlayProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const [activeStep, setActiveStep] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (state.status === "processing") {
      const interval = setInterval(() => {
        Animated.timing(fadeAnim, { toValue: 0, duration: 300, useNativeDriver: true }).start(() => {
          setActiveStep((prev) => (prev + 1) % steps.length);
          Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
        });
      }, 2200);
      return () => clearInterval(interval);
    }
  }, [state.status, steps.length, fadeAnim]);

  const step = steps[activeStep];

  const getStatusColor = () => {
    switch (state.status) {
      case "completed":
        return colors.success;
      case "failed":
        return colors.error;
      case "cancelled":
        return colors.warning;
      default:
        return colors.primary;
    }
  };

  const getStatusIcon = () => {
    switch (state.status) {
      case "completed":
        return "checkmark-circle";
      case "failed":
        return "close-circle";
      case "cancelled":
        return "stop-circle";
      default:
        return "hourglass";
    }
  };

  const getStatusTitle = () => {
    if (title) return title;
    switch (state.status) {
      case "queued":
        return "Queued...";
      case "processing":
        return "Processing...";
      case "completed":
        return "Completed!";
      case "failed":
        return "Failed";
      case "cancelled":
        return "Cancelled";
    }
  };

  const getStatusMessage = () => {
    if (state.error) return state.error;
    if (state.status === "processing" && step) return step.label;
    switch (state.status) {
      case "queued":
        return "Your request is queued and will start shortly.";
      case "completed":
        return "Your request has been completed successfully.";
      case "cancelled":
        return "The operation was cancelled.";
      default:
        return "Please wait...";
    }
  };

  const content = (
    <View style={styles.content}>
      {/* Status Icon */}
      {state.status === "processing" ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ marginBottom: SPACING.md }} />
      ) : (
        <Ionicons name={getStatusIcon() as any} size={48} color={getStatusColor()} style={{ marginBottom: SPACING.md }} />
      )}

      {/* Title */}
      <AppText variant="subheading" style={styles.title} align="center">
        {getStatusTitle()}
      </AppText>

      {/* Message */}
      {state.status === "processing" ? (
        <Animated.View style={[styles.stepCard, { opacity: fadeAnim }]}>
          <Ionicons name={step.icon as any} size={32} color={colors.primary} style={{ marginBottom: SPACING.xs }} />
          <AppText variant="body" color={colors.text.primary} align="center">
            {step.label}
          </AppText>
        </Animated.View>
      ) : (
        <AppText variant="body" color={colors.text.secondary} align="center" style={styles.message}>
          {getStatusMessage()}
        </AppText>
      )}

      {/* Progress Dots */}
      {state.status === "processing" && (
        <View style={styles.dotRow}>
          {steps.map((_, i) => (
            <View key={i} style={[styles.dot, i === activeStep && styles.dotActive]} />
          ))}
        </View>
      )}

      {/* Action Buttons */}
      {(state.status === "failed" || state.status === "cancelled") && (
        <View style={styles.buttonRow}>
          {state.canRetry && onRetry && (
            <TouchableOpacity
              style={[styles.button, styles.retryButton]}
              onPress={onRetry}
              activeOpacity={0.7}
            >
              <AppText variant="label" color={colors.primary}>
                Retry
              </AppText>
            </TouchableOpacity>
          )}
          {state.canCancel && onCancel && (
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={onCancel}
              activeOpacity={0.7}
            >
              <AppText variant="label" color={colors.error}>
                Cancel
              </AppText>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Powered By */}
      {state.status === "processing" && (
        <AppText variant="caption" color={colors.text.tertiary} align="center" style={styles.poweredBy}>
          Powered by AI · Secure Processing
        </AppText>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <BlurView intensity={20} tint={colors.text.primary === "#FFFFFF" ? "light" : "dark"} style={StyleSheet.absoluteFill} />
      {content}
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    padding: SPACING.xl,
    zIndex: 9999,
  },
  content: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: SPACING.xl,
    alignItems: "center",
    width: "100%",
    maxWidth: 320,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  title: {
    fontWeight: "700",
    color: colors.text.primary,
    marginBottom: SPACING.sm,
  },
  message: {
    lineHeight: 22,
    marginBottom: SPACING.md,
  },
  stepCard: {
    backgroundColor: "transparent",
    borderRadius: 12,
    padding: SPACING.md,
    alignItems: "center",
    marginBottom: SPACING.md,
    width: "100%",
  },
  dotRow: {
    flexDirection: "row",
    gap: SPACING.xs,
    marginBottom: SPACING.md,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.gray[300],
  },
  dotActive: {
    backgroundColor: colors.primary,
    width: 24,
  },
  buttonRow: {
    flexDirection: "row",
    gap: SPACING.md,
    marginTop: SPACING.md,
  },
  button: {
    flex: 1,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1.5,
  },
  retryButton: {
    borderColor: colors.primary,
    backgroundColor: `${colors.primary}15`,
  },
  cancelButton: {
    borderColor: colors.error,
    backgroundColor: `${colors.error}15`,
  },
  poweredBy: {
    marginTop: SPACING.sm,
  },
});
