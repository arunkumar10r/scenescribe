import React, { useRef, useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Haptics from "expo-haptics";
import * as Speech from "expo-speech";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useImageAnalysis } from "@fastshot/ai";
import { useAppContext } from "@/hooks/useAppContext";
import { Colors } from "@/constants/theme";
import PulseButton from "@/components/PulseButton";

type AnalysisStatus = "idle" | "capturing" | "analyzing" | "narrating" | "done";

export default function CameraScreen() {
  const insets = useSafeAreaInsets();
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [autoNarrate, setAutoNarrate] = useState(false);
  const [status, setStatus] = useState<AnalysisStatus>("idle");
  const [description, setDescription] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const autoNarrateTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { settings, addEntry } = useAppContext();
  const { analyzeImage, isLoading: isAnalyzing } = useImageAnalysis();

  // Cleanup speech and timers on unmount
  useEffect(() => {
    return () => {
      Speech.stop();
      if (autoNarrateTimer.current) clearTimeout(autoNarrateTimer.current);
    };
  }, []);

  // Auto narrate interval
  useEffect(() => {
    if (autoNarrate && status === "idle") {
      autoNarrateTimer.current = setTimeout(() => {
        handleAnalyze();
      }, 5000);
    }
    return () => {
      if (autoNarrateTimer.current) clearTimeout(autoNarrateTimer.current);
    };
    // handleAnalyze is intentionally excluded to avoid re-triggering on every render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoNarrate, status]);

  const triggerHaptic = useCallback(
    (type: "light" | "medium" | "heavy" | "success" | "error") => {
      if (!settings.hapticEnabled) return;
      switch (type) {
        case "light":
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          break;
        case "medium":
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          break;
        case "heavy":
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          break;
        case "success":
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          break;
        case "error":
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          break;
      }
    },
    [settings.hapticEnabled]
  );

  const speakDescription = useCallback(
    async (text: string) => {
      try {
        await Speech.stop();
        setIsSpeaking(true);
        setStatus("narrating");
        triggerHaptic("light");

        await new Promise<void>((resolve) => {
          Speech.speak(text, {
            language: settings.language.speechCode,
            rate: settings.voiceSpeed,
            pitch: 1.0,
            onDone: () => {
              setIsSpeaking(false);
              setStatus("done");
              resolve();
            },
            onError: () => {
              setIsSpeaking(false);
              setStatus("done");
              resolve();
            },
          });
        });
      } catch {
        setIsSpeaking(false);
        setStatus("done");
      }
    },
    [settings.language.speechCode, settings.voiceSpeed, triggerHaptic]
  );

  const handleAnalyze = useCallback(async () => {
    if (status === "capturing" || status === "analyzing" || isAnalyzing) return;

    triggerHaptic("medium");
    setErrorMsg("");
    setStatus("capturing");

    try {
      const photo = await cameraRef.current?.takePictureAsync({
        quality: 0.7,
        base64: false,
        skipProcessing: true,
      });

      if (!photo?.uri) {
        throw new Error("Failed to capture photo");
      }

      setStatus("analyzing");
      triggerHaptic("light");

      const prompt = `You are an accessibility assistant. Describe this scene in vivid detail for a visually impaired person. Include: what objects are present and their positions, any people and their actions, lighting conditions, spatial layout, any text visible, and any potential hazards or important elements. Be concise but thorough. Respond in ${settings.language.name}.`;

      const result = await analyzeImage({
        imageUrl: photo.uri,
        prompt,
      });

      if (result && typeof result === "string") {
        setDescription(result);
        triggerHaptic("success");
        await addEntry(result, settings.language.code, settings.language.name);
        await speakDescription(result);
      } else {
        throw new Error("No description received");
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Analysis failed. Please retry.";
      setErrorMsg(msg);
      setStatus("idle");
      triggerHaptic("error");
    }
  }, [
    status,
    isAnalyzing,
    settings.language,
    analyzeImage,
    addEntry,
    speakDescription,
    triggerHaptic,
  ]);

  const handleStopSpeech = useCallback(async () => {
    await Speech.stop();
    setIsSpeaking(false);
    setStatus("idle");
    triggerHaptic("light");
  }, [triggerHaptic]);

  const handleToggleAutoNarrate = useCallback(() => {
    triggerHaptic("medium");
    setAutoNarrate((prev) => !prev);
  }, [triggerHaptic]);

  const getStatusLabel = () => {
    switch (status) {
      case "capturing":
        return "Capturing image…";
      case "analyzing":
        return "Analyzing scene…";
      case "narrating":
        return "Narrating…";
      default:
        return autoNarrate ? "Auto-Narrate active" : "Ready";
    }
  };

  // Camera permission screens
  if (!permission) {
    return (
      <View style={styles.permissionContainer}>
        <ActivityIndicator color={Colors.primary} size="large" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <MaterialCommunityIcons
          name="camera-off"
          size={64}
          color={Colors.primary}
        />
        <Text style={styles.permissionTitle}>Camera Access Required</Text>
        <Text style={styles.permissionText}>
          Scenescribe needs camera access to analyze your environment and
          provide audio descriptions.
        </Text>
        <TouchableOpacity
          style={styles.permissionButton}
          onPress={requestPermission}
          accessibilityLabel="Grant camera permission"
          accessibilityRole="button"
        >
          <Text style={styles.permissionButtonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isProcessing =
    status === "capturing" || status === "analyzing" || isAnalyzing;

  return (
    <View style={styles.container}>
      {/* Full-screen camera */}
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFillObject}
        facing="back"
        enableTorch={settings.flashlightAssist}
      />

      {/* Dark gradient overlay at top */}
      <View style={[styles.topOverlay, { paddingTop: insets.top + 8 }]}>
        <View style={styles.headerRow}>
          <View>
            <Text
              style={styles.appTitle}
              accessibilityRole="header"
              accessibilityLabel="Scenescribe Live Narrator"
            >
              Scenescribe
            </Text>
            <Text style={styles.appSubtitle}>Live Narrator</Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              isProcessing && styles.statusBadgeActive,
            ]}
            accessibilityLiveRegion="polite"
            accessibilityLabel={`Status: ${getStatusLabel()}`}
          >
            {isProcessing && (
              <ActivityIndicator
                size="small"
                color={Colors.primary}
                style={styles.statusSpinner}
              />
            )}
            <Text style={styles.statusText}>{getStatusLabel()}</Text>
          </View>
        </View>
      </View>

      {/* Description overlay */}
      {(description || errorMsg) && (
        <View style={styles.descriptionOverlay}>
          <ScrollView
            style={styles.descriptionScroll}
            showsVerticalScrollIndicator={false}
            accessibilityLabel="Scene description"
          >
            {errorMsg ? (
              <View style={styles.errorRow}>
                <Ionicons name="alert-circle" size={18} color={Colors.error} />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            ) : (
              <View style={styles.descriptionRow}>
                <Ionicons
                  name={isSpeaking ? "volume-high" : "volume-medium-outline"}
                  size={18}
                  color={Colors.primary}
                  style={styles.descriptionIcon}
                />
                <Text style={styles.descriptionText}>{description}</Text>
              </View>
            )}
          </ScrollView>
        </View>
      )}

      {/* Bottom controls */}
      <View
        style={[
          styles.bottomControls,
          { paddingBottom: insets.bottom + 16 },
        ]}
      >
        {/* Auto-Narrate toggle & Stop button row */}
        <View style={styles.secondaryRow}>
          <TouchableOpacity
            style={[
              styles.autoNarrateBtn,
              autoNarrate && styles.autoNarrateBtnActive,
            ]}
            onPress={handleToggleAutoNarrate}
            accessibilityLabel={`Auto-Narrate: ${autoNarrate ? "On" : "Off"}`}
            accessibilityRole="switch"
            accessibilityState={{ checked: autoNarrate }}
          >
            <MaterialCommunityIcons
              name="refresh-auto"
              size={18}
              color={autoNarrate ? Colors.background : Colors.textSecondary}
            />
            <Text
              style={[
                styles.autoNarrateText,
                autoNarrate && styles.autoNarrateTextActive,
              ]}
            >
              Auto-Narrate
            </Text>
          </TouchableOpacity>

          {isSpeaking && (
            <TouchableOpacity
              style={styles.stopBtn}
              onPress={handleStopSpeech}
              accessibilityLabel="Stop narration"
              accessibilityRole="button"
            >
              <Ionicons name="stop-circle" size={18} color={Colors.primary} />
              <Text style={styles.stopBtnText}>Stop</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Main analyze button */}
        <View style={styles.analyzeRow}>
          <PulseButton
            onPress={handleAnalyze}
            disabled={isProcessing}
            pulsing={!isProcessing && !isSpeaking}
            style={styles.analyzeButton}
            accessibilityLabel="Analyze current scene"
            accessibilityHint="Takes a photo and provides an audio description of your surroundings"
            accessibilityRole="button"
          >
            <View style={styles.analyzeButtonInner}>
              {isProcessing ? (
                <ActivityIndicator size="large" color={Colors.background} />
              ) : (
                <Ionicons name="scan" size={36} color={Colors.background} />
              )}
              <Text style={styles.analyzeButtonText}>
                {isProcessing ? "Analyzing…" : "Analyze & Narrate"}
              </Text>
            </View>
          </PulseButton>
        </View>

        {/* Flashlight indicator */}
        {settings.flashlightAssist && (
          <View style={styles.flashIndicator}>
            <Ionicons name="flashlight" size={14} color={Colors.primary} />
            <Text style={styles.flashIndicatorText}>Flash ON</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  permissionContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  permissionTitle: {
    color: Colors.text,
    fontSize: 22,
    fontWeight: "700",
    marginTop: 24,
    marginBottom: 12,
    textAlign: "center",
  },
  permissionText: {
    color: Colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
    marginBottom: 32,
  },
  permissionButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 30,
  },
  permissionButtonText: {
    color: Colors.background,
    fontSize: 16,
    fontWeight: "700",
  },
  topOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.55)",
    paddingHorizontal: 20,
    paddingBottom: 16,
    zIndex: 10,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  appTitle: {
    color: Colors.primary,
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  appSubtitle: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: "500",
    marginTop: 1,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.1)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },
  statusBadgeActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryDim,
  },
  statusSpinner: {
    marginRight: 6,
  },
  statusText: {
    color: Colors.text,
    fontSize: 11,
    fontWeight: "600",
  },
  descriptionOverlay: {
    position: "absolute",
    bottom: 220,
    left: 16,
    right: 16,
    maxHeight: 140,
    backgroundColor: "rgba(0,0,0,0.82)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 14,
    zIndex: 10,
  },
  descriptionScroll: {
    maxHeight: 116,
  },
  descriptionRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  descriptionIcon: {
    marginRight: 8,
    marginTop: 2,
  },
  descriptionText: {
    color: Colors.text,
    fontSize: 14,
    lineHeight: 21,
    flex: 1,
    fontWeight: "400",
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  errorText: {
    color: Colors.error,
    fontSize: 13,
    lineHeight: 20,
    marginLeft: 8,
    flex: 1,
  },
  bottomControls: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.75)",
    paddingTop: 16,
    paddingHorizontal: 24,
    zIndex: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  secondaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  autoNarrateBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surfaceElevated,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  autoNarrateBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  autoNarrateText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: "600",
    marginLeft: 6,
  },
  autoNarrateTextActive: {
    color: Colors.background,
  },
  stopBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  stopBtnText: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: "600",
    marginLeft: 6,
  },
  analyzeRow: {
    alignItems: "center",
  },
  analyzeButton: {
    width: 200,
    height: 64,
    backgroundColor: Colors.primary,
    borderRadius: 32,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 10,
  },
  analyzeButtonInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  analyzeButtonText: {
    color: Colors.background,
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  flashIndicator: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  flashIndicatorText: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: "600",
    marginLeft: 4,
  },
});
