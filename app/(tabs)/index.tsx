import React, {
  useRef,
  useState,
  useCallback,
  useEffect,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Haptics from "expo-haptics";
import * as Speech from "expo-speech";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useImageAnalysis } from "@fastshot/ai";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  cancelAnimation,
  Easing,
} from "react-native-reanimated";
import { Accelerometer } from "expo-sensors";
import { useAppContext } from "@/hooks/useAppContext";
import { Colors } from "@/constants/theme";
import { buildNarratorPrompt } from "@/utils/buildPrompt";
import { isTooSimilar } from "@/utils/stringSimilarity";

// ─── Types ────────────────────────────────────────────────────────────────────
type AnalysisStatus =
  | "idle"
  | "capturing"
  | "analyzing"
  | "narrating"
  | "done";
type MotionLevel = "stable" | "rapid";

// ─── Sub-Components ───────────────────────────────────────────────────────────

function LiveIndicator() {
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 50 }),
        withTiming(0.12, { duration: 650, easing: Easing.out(Easing.ease) }),
        withTiming(1, { duration: 650, easing: Easing.in(Easing.ease) })
      ),
      -1,
      false
    );
    return () => cancelAnimation(opacity);
  }, [opacity]);

  const dotStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <View style={liveStyles.container}>
      <Animated.View style={[liveStyles.dot, dotStyle]} />
      <Text style={liveStyles.text}>LIVE</Text>
    </View>
  );
}

const liveStyles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(220,40,40,0.18)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(220,40,40,0.45)",
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: "#FF3B3B",
  },
  text: {
    color: "#FF5A5A",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.8,
  },
});

// ─── Wave Bar ─────────────────────────────────────────────────────────────────
interface WaveBarProps {
  maxRatio: number;
  isActive: boolean;
  durationOffset: number;
}
function WaveBar({ maxRatio, isActive, durationOffset }: WaveBarProps) {
  const h = useSharedValue(3);

  useEffect(() => {
    if (isActive) {
      const dur = 160 + durationOffset;
      h.value = withRepeat(
        withSequence(
          withTiming(maxRatio * 28, { duration: dur }),
          withTiming(3, { duration: dur })
        ),
        -1,
        false
      );
    } else {
      cancelAnimation(h);
      h.value = withTiming(3, { duration: 200 });
    }
    return () => cancelAnimation(h);
  }, [isActive, h, maxRatio, durationOffset]);

  const style = useAnimatedStyle(() => ({ height: h.value }));
  return <Animated.View style={[waveStyles.bar, style]} />;
}

const WAVE_BARS = [0.4, 0.7, 1.0, 0.65, 0.9, 0.5, 0.8, 0.45, 0.75, 0.35, 0.6, 0.85];

function AudioWaveform({ isActive }: { isActive: boolean }) {
  return (
    <View style={waveStyles.container}>
      {WAVE_BARS.map((ratio, i) => (
        <WaveBar
          key={i}
          maxRatio={ratio}
          isActive={isActive}
          durationOffset={(i % 4) * 55}
        />
      ))}
    </View>
  );
}

const waveStyles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    height: 32,
    paddingHorizontal: 4,
  },
  bar: {
    width: 3,
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
});

// ─── Focus Reticle ────────────────────────────────────────────────────────────
function FocusReticle({ size = 90 }: { size?: number }) {
  const cornerSize = 18;
  const borderW = 2;
  const c = "rgba(255,255,255,0.85)";
  return (
    <View style={{ width: size, height: size, position: "relative" }}>
      {/* TL */}
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: cornerSize,
          height: cornerSize,
          borderTopWidth: borderW,
          borderLeftWidth: borderW,
          borderColor: c,
        }}
      />
      {/* TR */}
      <View
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          width: cornerSize,
          height: cornerSize,
          borderTopWidth: borderW,
          borderRightWidth: borderW,
          borderColor: c,
        }}
      />
      {/* BL */}
      <View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          width: cornerSize,
          height: cornerSize,
          borderBottomWidth: borderW,
          borderLeftWidth: borderW,
          borderColor: c,
        }}
      />
      {/* BR */}
      <View
        style={{
          position: "absolute",
          bottom: 0,
          right: 0,
          width: cornerSize,
          height: cornerSize,
          borderBottomWidth: borderW,
          borderRightWidth: borderW,
          borderColor: c,
        }}
      />
      {/* Center dot */}
      <View
        style={{
          position: "absolute",
          top: size / 2 - 2,
          left: size / 2 - 2,
          width: 4,
          height: 4,
          borderRadius: 2,
          backgroundColor: "rgba(255,255,255,0.6)",
        }}
      />
    </View>
  );
}

// ─── Animated Subtitle ────────────────────────────────────────────────────────
// Smooth fade-in + slide-up whenever the text content changes.
interface AnimatedSubtitleProps {
  text: string;
  isError?: boolean;
}
function AnimatedSubtitle({ text, isError = false }: AnimatedSubtitleProps) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(14);

  useEffect(() => {
    // Reset position, then animate in with a gentle slide-up
    opacity.value = 0;
    translateY.value = 14;
    opacity.value = withTiming(1, { duration: 320, easing: Easing.out(Easing.ease) });
    translateY.value = withTiming(0, { duration: 320, easing: Easing.out(Easing.ease) });
  }, [text, opacity, translateY]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  if (isError) {
    return (
      <Animated.View style={[subtitleAnimStyles.errorRow, animStyle]}>
        <Ionicons
          name="alert-circle"
          size={16}
          color={Colors.error}
          style={{ marginRight: 6 }}
        />
        <Text style={subtitleAnimStyles.errorText}>{text}</Text>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={animStyle}>
      <Text style={subtitleAnimStyles.subtitleText}>{text}</Text>
    </Animated.View>
  );
}

const subtitleAnimStyles = StyleSheet.create({
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  errorText: {
    color: Colors.error,
    fontSize: 13,
    lineHeight: 19,
    flex: 1,
  },
  subtitleText: {
    color: "rgba(255,255,255,0.92)",
    fontSize: 13.5,
    lineHeight: 20,
    fontWeight: "400",
    letterSpacing: 0.1,
  },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function CameraScreen() {
  const insets = useSafeAreaInsets();
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();

  // Core state
  const [liveMode, setLiveMode] = useState(true);
  const [status, setStatus] = useState<AnalysisStatus>("idle");
  const [description, setDescription] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [motionLevel, setMotionLevel] = useState<MotionLevel>("stable");

  // Refs (mutable, no re-render)
  const liveModeRef = useRef(true);
  const isProcessingRef = useRef(false);
  const analyzeCallbackRef = useRef<(() => Promise<void>) | null>(null);
  const nextTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cameraStartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const motionHistoryRef = useRef<number[]>([]);
  // Tracks the last description that was actually narrated — used for the
  // client-side similarity filter so the Live Commentator stays dynamic.
  const lastSpokenRef = useRef<string>("");
  // Tracks consecutive AI failures for connectivity-aware retry back-off
  const consecutiveFailsRef = useRef(0);

  const { settings, addEntry } = useAppContext();
  const { analyzeImage } = useImageAnalysis();

  // ── Sync live mode ref ───────────────────────────────────────────────────
  useEffect(() => {
    liveModeRef.current = liveMode;
    if (!liveMode) {
      if (nextTimerRef.current) clearTimeout(nextTimerRef.current);
      // Stop ongoing speech when live mode is turned off
      Speech.stop();
      setIsSpeaking(false);
      if (status === "narrating") setStatus("idle");
    }
  }, [liveMode, status]);

  // ── Cleanup on unmount ───────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      Speech.stop();
      if (nextTimerRef.current) clearTimeout(nextTimerRef.current);
      if (cameraStartTimerRef.current) clearTimeout(cameraStartTimerRef.current);
    };
  }, []);

  // ── Accelerometer ────────────────────────────────────────────────────────
  useEffect(() => {
    let subscription: ReturnType<typeof Accelerometer.addListener> | null =
      null;
    try {
      Accelerometer.setUpdateInterval(350);
      subscription = Accelerometer.addListener(({ x, y, z }) => {
        const magnitude = Math.sqrt(x * x + y * y + z * z);
        const movement = Math.abs(magnitude - 1.0); // remove gravity baseline
        motionHistoryRef.current = [
          ...motionHistoryRef.current.slice(-5),
          movement,
        ];
        const avg =
          motionHistoryRef.current.reduce((a, b) => a + b, 0) /
          motionHistoryRef.current.length;
        setMotionLevel(avg > 0.28 ? "rapid" : "stable");
      });
    } catch {
      // Sensor not available on this device — fall back to stable
    }
    return () => {
      subscription?.remove();
    };
  }, []);

  // ── Haptics helper ───────────────────────────────────────────────────────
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

  // ── Schedule next live-loop capture ─────────────────────────────────────
  // Uses a ref to call handleAnalyze — avoids circular deps in useCallback.
  // `delay` defaults to 700 ms (normal cadence); a longer value is passed
  // after a network failure to implement connectivity back-off.
  const scheduleNextCapture = useCallback((delay = 700) => {
    if (!liveModeRef.current) return;
    if (nextTimerRef.current) clearTimeout(nextTimerRef.current);
    nextTimerRef.current = setTimeout(() => {
      if (liveModeRef.current && !isProcessingRef.current) {
        analyzeCallbackRef.current?.();
      }
    }, delay);
  }, []);

  // ── Main capture-analyze-narrate cycle ──────────────────────────────────
  const handleAnalyze = useCallback(async () => {
    if (isProcessingRef.current) return;
    isProcessingRef.current = true;
    setErrorMsg("");
    setStatus("capturing");
    triggerHaptic("medium");

    // Retry delay — overridden below on network failure for back-off
    let retryDelay = 700;

    try {
      const photo = await cameraRef.current?.takePictureAsync({
        quality: 0.7,
        base64: false,
        skipProcessing: true,
        shutterSound: false,
      });

      if (!photo?.uri) throw new Error("Failed to capture photo");

      setStatus("analyzing");
      triggerHaptic("light");

      const prompt = buildNarratorPrompt(
        settings.language.code,
        motionLevel === "rapid",
        settings.narrativeVerbosity,
        settings.voicePersonality
      );

      const result = await analyzeImage({ imageUrl: photo.uri, prompt });

      if (result && typeof result === "string") {
        // ── Success — reset connectivity failure counter ──────────────────
        consecutiveFailsRef.current = 0;

        // ── Similarity gate ─────────────────────────────────────────────────
        // Skip narration when the new description is >80 % similar to the
        // last one that was actually spoken.  This keeps the Live Commentator
        // dynamic and non-repetitive, matching the Python reference logic.
        if (isTooSimilar(result, lastSpokenRef.current, 0.8)) {
          // Still update the subtitle text so the UI reflects the latest
          // analysis, but do not speak it out loud.
          setDescription(result);
          setStatus("idle");
          // Do NOT save to history — it would just be a duplicate entry.
          return; // finally block still runs → scheduleNextCapture()
        }
        // ────────────────────────────────────────────────────────────────────

        setDescription(result);
        triggerHaptic("success");

        // Auto-save every narration to history (significant event tracking)
        await addEntry(result, settings.language.code, settings.language.name);

        // Narrate
        setStatus("narrating");
        setIsSpeaking(true);
        triggerHaptic("light");

        await new Promise<void>((resolve) => {
          Speech.speak(result, {
            language: settings.language.speechCode,
            rate: settings.voiceSpeed,
            pitch: 1.0,
            onDone: () => {
              setIsSpeaking(false);
              setStatus("idle");
              resolve();
            },
            onError: () => {
              setIsSpeaking(false);
              setStatus("idle");
              resolve();
            },
          });
        });

        // Record the description we just spoke so the next cycle can compare
        // against it.
        lastSpokenRef.current = result;
      } else {
        throw new Error("No description received");
      }
    } catch (err) {
      // ── Connectivity back-off ──────────────────────────────────────────
      // Increment failure counter and scale retry delay so intermittent
      // signal drops don't spam the API or cause jarring rapid failures.
      consecutiveFailsRef.current += 1;
      const failCount = Math.min(consecutiveFailsRef.current, 5);
      // Back-off: 1.5 s → 3 s → 4.5 s → 6 s → 7.5 s (capped at 8 s)
      retryDelay = Math.min(1500 * failCount, 8000);

      const msg =
        err instanceof Error ? err.message : "Analysis failed. Please retry.";
      setErrorMsg(msg);
      setStatus("idle");

      // Primary error haptic
      triggerHaptic("error");

      // Secondary pulse after 380 ms to signal "connectivity issue, retrying"
      if (settings.hapticEnabled) {
        setTimeout(() => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }, 380);
      }
    } finally {
      isProcessingRef.current = false;
      // Continue the live loop; pass the back-off delay on failure
      scheduleNextCapture(retryDelay);
    }
  }, [
    settings.language,
    settings.voiceSpeed,
    settings.narrativeVerbosity,
    settings.voicePersonality,
    settings.hapticEnabled,
    motionLevel,
    analyzeImage,
    addEntry,
    triggerHaptic,
    scheduleNextCapture,
  ]);

  // Keep the ref updated whenever handleAnalyze is recreated
  useEffect(() => {
    analyzeCallbackRef.current = handleAnalyze;
  }, [handleAnalyze]);

  // ── Auto-start live mode when camera is ready ────────────────────────────
  useEffect(() => {
    if (cameraReady && liveModeRef.current && !isProcessingRef.current) {
      cameraStartTimerRef.current = setTimeout(() => {
        if (liveModeRef.current && !isProcessingRef.current) {
          analyzeCallbackRef.current?.();
        }
      }, 900);
    }
    return () => {
      if (cameraStartTimerRef.current) clearTimeout(cameraStartTimerRef.current);
    };
  }, [cameraReady]);

  // ── Tap to Silence ───────────────────────────────────────────────────────
  const handleTapToSilence = useCallback(() => {
    if (!isSpeaking) return;
    Speech.stop();
    setIsSpeaking(false);
    setStatus("idle");
    triggerHaptic("medium");
    // Live loop will continue via scheduleNextCapture from finally block
  }, [isSpeaking, triggerHaptic]);

  // ── Toggle live mode ─────────────────────────────────────────────────────
  const handleToggleLiveMode = useCallback(() => {
    triggerHaptic("medium");
    setLiveMode((prev) => {
      const next = !prev;
      liveModeRef.current = next;
      if (next && cameraReady && !isProcessingRef.current) {
        setTimeout(() => {
          if (liveModeRef.current && !isProcessingRef.current) {
            analyzeCallbackRef.current?.();
          }
        }, 400);
      }
      return next;
    });
  }, [triggerHaptic, cameraReady]);

  // ── Manual analyze (non-live mode) ──────────────────────────────────────
  const handleManualAnalyze = useCallback(async () => {
    if (isProcessingRef.current || isSpeaking) return;
    // Temporarily disable live scheduling
    if (nextTimerRef.current) clearTimeout(nextTimerRef.current);
    await handleAnalyze();
  }, [handleAnalyze, isSpeaking]);

  // ── Status label ─────────────────────────────────────────────────────────
  const getStatusLabel = (): string => {
    switch (status) {
      case "capturing":
        return "Capturing…";
      case "analyzing":
        return "Analyzing…";
      case "narrating":
        return "Narrating…";
      default:
        return motionLevel === "rapid" ? "Moving" : "Ready";
    }
  };

  const isProcessing =
    status === "capturing" || status === "analyzing";

  // ── Permission screens ───────────────────────────────────────────────────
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
          provide live audio descriptions.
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

  return (
    <View style={styles.container}>
      {/* Full-screen camera */}
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFillObject}
        facing="back"
        enableTorch={settings.flashlightAssist}
        onCameraReady={() => setCameraReady(true)}
      />

      {/* Tap-to-silence gesture layer (covers camera area only) */}
      <Pressable
        style={styles.tapSilenceLayer}
        onPress={handleTapToSilence}
        accessibilityLabel={
          isSpeaking ? "Tap to silence narration" : undefined
        }
        accessibilityRole={isSpeaking ? "button" : "none"}
      />

      {/* ── TOP HUD ─────────────────────────────────────── */}
      <View style={[styles.topHud, { paddingTop: insets.top + 8 }]}>
        <View style={styles.hudRow}>
          {/* Left: LIVE indicator or status */}
          <View style={styles.hudLeft}>
            {liveMode ? (
              <LiveIndicator />
            ) : (
              <View style={styles.manualBadge}>
                <Ionicons name="pause-circle" size={12} color={Colors.textSecondary} />
                <Text style={styles.manualBadgeText}>MANUAL</Text>
              </View>
            )}
          </View>

          {/* Center: App title */}
          <Text style={styles.appTitle} accessibilityRole="header">
            Scenescribe
          </Text>

          {/* Right: Motion badge */}
          <View
            style={[
              styles.motionBadge,
              motionLevel === "rapid" && styles.motionBadgeRapid,
            ]}
          >
            <Text style={styles.motionBadgeText}>
              {motionLevel === "rapid" ? "🏃" : "🧍"}{" "}
              {motionLevel === "rapid" ? "MOVING" : "STILL"}
            </Text>
          </View>
        </View>

        {/* Processing status bar */}
        {isProcessing && (
          <View style={styles.processingBar}>
            <ActivityIndicator size="small" color={Colors.primary} />
            <Text style={styles.processingText}>{getStatusLabel()}</Text>
          </View>
        )}
      </View>

      {/* ── FOCUS RETICLE (center) ───────────────────────── */}
      <View style={styles.reticleWrapper} pointerEvents="none">
        <FocusReticle size={100} />
      </View>

      {/* ── TAP TO SILENCE hint ──────────────────────────── */}
      {isSpeaking && (
        <View style={styles.silenceHintWrapper} pointerEvents="none">
          <View style={styles.silenceHint}>
            <Ionicons name="hand-left-outline" size={14} color="rgba(255,255,255,0.7)" />
            <Text style={styles.silenceHintText}>Tap anywhere to silence</Text>
          </View>
        </View>
      )}

      {/* ── WAVEFORM (above subtitles) ───────────────────── */}
      {isSpeaking && (
        <View style={styles.waveformWrapper} pointerEvents="none">
          <AudioWaveform isActive={isSpeaking} />
        </View>
      )}

      {/* ── SUBTITLE OVERLAY ─────────────────────────────── */}
      {(description || errorMsg) && (
        <View style={styles.subtitleOverlay} pointerEvents="none">
          <ScrollView
            style={styles.subtitleScroll}
            showsVerticalScrollIndicator={false}
            accessibilityLabel="Live scene description"
          >
            <AnimatedSubtitle
              text={errorMsg || description}
              isError={!!errorMsg}
            />
          </ScrollView>
        </View>
      )}

      {/* ── BOTTOM CONTROLS ──────────────────────────────── */}
      <View
        style={[styles.bottomControls, { paddingBottom: insets.bottom + 12 }]}
      >
        <View style={styles.controlsRow}>
          {/* Live mode toggle */}
          <TouchableOpacity
            style={[
              styles.liveToggleBtn,
              liveMode && styles.liveToggleBtnActive,
            ]}
            onPress={handleToggleLiveMode}
            accessibilityLabel={`Live mode: ${liveMode ? "on" : "off"}. Tap to toggle.`}
            accessibilityRole="switch"
            accessibilityState={{ checked: liveMode }}
          >
            <View
              style={[
                styles.liveToggleDot,
                liveMode && styles.liveToggleDotActive,
              ]}
            />
            <Text
              style={[
                styles.liveToggleText,
                liveMode && styles.liveToggleTextActive,
              ]}
            >
              {liveMode ? "LIVE ON" : "LIVE OFF"}
            </Text>
          </TouchableOpacity>

          {/* Status / verbosity badge */}
          <View style={styles.infoBadge}>
            <Ionicons
              name={
                settings.narrativeVerbosity === "descriptive"
                  ? "mic"
                  : "mic-outline"
              }
              size={12}
              color={Colors.textMuted}
            />
            <Text style={styles.infoBadgeText}>
              {settings.narrativeVerbosity === "descriptive"
                ? "Detailed"
                : "Concise"}
            </Text>
          </View>

          {/* Flash indicator / status chip */}
          {settings.flashlightAssist ? (
            <View style={styles.flashBadge}>
              <Ionicons name="flashlight" size={12} color={Colors.primary} />
              <Text style={styles.flashBadgeText}>Flash</Text>
            </View>
          ) : null}
        </View>

        {/* Manual capture button (only in non-live mode) */}
        {!liveMode && (
          <TouchableOpacity
            style={[
              styles.manualCaptureBtn,
              (isProcessing || isSpeaking) && styles.manualCaptureBtnDisabled,
            ]}
            onPress={handleManualAnalyze}
            disabled={isProcessing || isSpeaking}
            accessibilityLabel="Analyze current scene"
            accessibilityHint="Takes a photo and provides a live audio description"
            accessibilityRole="button"
          >
            {isProcessing ? (
              <ActivityIndicator size="small" color={Colors.background} />
            ) : (
              <Ionicons name="scan" size={20} color={Colors.background} />
            )}
            <Text style={styles.manualCaptureBtnText}>
              {isProcessing ? "Analyzing…" : "Analyze Scene"}
            </Text>
          </TouchableOpacity>
        )}

        {/* Stop button when speaking in manual mode */}
        {!liveMode && isSpeaking && (
          <TouchableOpacity
            style={styles.stopBtn}
            onPress={handleTapToSilence}
            accessibilityLabel="Stop narration"
            accessibilityRole="button"
          >
            <Ionicons name="stop-circle" size={16} color={Colors.primary} />
            <Text style={styles.stopBtnText}>Stop Narration</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  // Permission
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
  // Tap-to-silence overlay (invisible, covers camera area minus HUD/controls)
  tapSilenceLayer: {
    position: "absolute",
    top: 80,
    left: 0,
    right: 0,
    bottom: 130,
    zIndex: 5,
  },
  // Top HUD
  topHud: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.60)",
    paddingHorizontal: 16,
    paddingBottom: 12,
    zIndex: 10,
  },
  hudRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  hudLeft: {
    flex: 1,
    alignItems: "flex-start",
  },
  appTitle: {
    color: Colors.primary,
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: 0.3,
    flex: 0,
  },
  manualBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255,255,255,0.08)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  manualBadgeText: {
    color: Colors.textSecondary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
  },
  motionBadge: {
    flex: 1,
    alignItems: "flex-end",
    backgroundColor: "transparent",
  },
  motionBadgeRapid: {},
  motionBadgeText: {
    color: "rgba(255,255,255,0.55)",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  processingBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
    backgroundColor: Colors.primaryDim,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    alignSelf: "center",
  },
  processingText: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  // Focus reticle
  reticleWrapper: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 4,
  },
  // Silence hint
  silenceHintWrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 195,
    alignItems: "center",
    zIndex: 6,
  },
  silenceHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(0,0,0,0.45)",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  silenceHintText: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 11,
    fontWeight: "500",
  },
  // Waveform
  waveformWrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 230,
    alignItems: "center",
    zIndex: 7,
  },
  // Subtitle overlay
  subtitleOverlay: {
    position: "absolute",
    bottom: 120,
    left: 0,
    right: 0,
    maxHeight: 100,
    backgroundColor: "rgba(0,0,0,0.72)",
    paddingHorizontal: 18,
    paddingVertical: 10,
    zIndex: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },
  subtitleScroll: {
    maxHeight: 80,
  },
  subtitleText: {
    color: "rgba(255,255,255,0.92)",
    fontSize: 13.5,
    lineHeight: 20,
    fontWeight: "400",
    letterSpacing: 0.1,
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  errorText: {
    color: Colors.error,
    fontSize: 13,
    lineHeight: 19,
    flex: 1,
  },
  // Bottom controls
  bottomControls: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.82)",
    paddingTop: 12,
    paddingHorizontal: 18,
    zIndex: 10,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.07)",
    gap: 10,
  },
  controlsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  liveToggleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.surfaceElevated,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  liveToggleBtnActive: {
    backgroundColor: "rgba(220,40,40,0.15)",
    borderColor: "rgba(220,40,40,0.5)",
  },
  liveToggleDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: Colors.textMuted,
  },
  liveToggleDotActive: {
    backgroundColor: "#FF3B3B",
  },
  liveToggleText: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.0,
  },
  liveToggleTextActive: {
    color: "#FF5A5A",
  },
  infoBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.surfaceElevated,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  infoBadgeText: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: "600",
  },
  flashBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.primaryDim,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.primary,
    marginLeft: "auto" as unknown as number,
  },
  flashBadgeText: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: "700",
  },
  manualCaptureBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.primary,
    paddingVertical: 13,
    borderRadius: 24,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  manualCaptureBtnDisabled: {
    opacity: 0.5,
  },
  manualCaptureBtnText: {
    color: Colors.background,
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  stopBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryDim,
  },
  stopBtnText: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: "700",
  },
});
