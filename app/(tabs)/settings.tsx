import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Modal,
  FlatList,
  Pressable,
} from "react-native";
import * as Haptics from "expo-haptics";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppContext } from "@/hooks/useAppContext";
import { Colors } from "@/constants/theme";
import { LANGUAGES, Language } from "@/constants/languages";
import type { VerbosityLevel, VoicePersonality } from "@/utils/buildPrompt";

const SPEED_OPTIONS = [
  { label: "0.5×", value: 0.5 },
  { label: "0.75×", value: 0.75 },
  { label: "1×", value: 1.0 },
  { label: "1.25×", value: 1.25 },
  { label: "1.5×", value: 1.5 },
  { label: "2×", value: 2.0 },
];

interface SettingRowProps {
  icon: React.ReactNode;
  label: string;
  subtitle?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
}

function SettingRow({
  icon,
  label,
  subtitle,
  right,
  onPress,
  accessibilityLabel,
}: SettingRowProps) {
  const content = (
    <View style={styles.settingRow}>
      <View style={styles.settingIcon}>{icon}</View>
      <View style={styles.settingContent}>
        <Text style={styles.settingLabel}>{label}</Text>
        {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
      </View>
      {right && <View style={styles.settingRight}>{right}</View>}
      {onPress && !right && (
        <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityRole="button"
        activeOpacity={0.7}
      >
        {content}
      </TouchableOpacity>
    );
  }
  return content;
}

// ─── Chip Toggle Row ──────────────────────────────────────────────────────────
interface ChipToggleRowProps<T extends string> {
  options: { label: string; value: T; description?: string }[];
  selected: T;
  onSelect: (value: T) => void;
}
function ChipToggleRow<T extends string>({
  options,
  selected,
  onSelect,
}: ChipToggleRowProps<T>) {
  return (
    <View style={styles.chipRow}>
      {options.map((opt) => (
        <TouchableOpacity
          key={opt.value}
          style={[
            styles.chip,
            selected === opt.value && styles.chipActive,
          ]}
          onPress={() => onSelect(opt.value)}
          accessibilityRole="radio"
          accessibilityState={{ selected: selected === opt.value }}
          accessibilityLabel={opt.label + (opt.description ? ` — ${opt.description}` : "")}
        >
          <Text
            style={[
              styles.chipText,
              selected === opt.value && styles.chipTextActive,
            ]}
          >
            {opt.label}
          </Text>
          {opt.description && (
            <Text
              style={[
                styles.chipSubText,
                selected === opt.value && styles.chipSubTextActive,
              ]}
            >
              {opt.description}
            </Text>
          )}
        </TouchableOpacity>
      ))}
    </View>
  );
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const {
    settings,
    updateLanguage,
    updateHapticEnabled,
    updateVoiceSpeed,
    updateScreenReaderOptimized,
    updateFlashlightAssist,
    updateNarrativeVerbosity,
    updateVoicePersonality,
  } = useAppContext();

  const [langModalVisible, setLangModalVisible] = useState(false);

  const triggerHaptic = (enabled = true) => {
    if (enabled && settings.hapticEnabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleLanguageSelect = async (lang: Language) => {
    triggerHaptic();
    await updateLanguage(lang);
    setLangModalVisible(false);
  };

  const handleToggleHaptic = async (val: boolean) => {
    if (val) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await updateHapticEnabled(val);
  };

  const handleSpeedSelect = async (speed: number) => {
    triggerHaptic();
    await updateVoiceSpeed(speed);
  };

  const handleVerbositySelect = async (v: VerbosityLevel) => {
    triggerHaptic();
    await updateNarrativeVerbosity(v);
  };

  const handlePersonalitySelect = async (p: VoicePersonality) => {
    triggerHaptic();
    await updateVoicePersonality(p);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle} accessibilityRole="header">
          Settings
        </Text>
        <Text style={styles.headerSubtitle}>Customize your experience</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Narration Section ──────────────────────────── */}
        <Text style={styles.sectionTitle}>Narration</Text>
        <View style={styles.sectionCard}>
          {/* Language */}
          <SettingRow
            icon={
              <Ionicons name="language" size={20} color={Colors.primary} />
            }
            label="Language"
            subtitle={`${settings.language.flag} ${settings.language.name}`}
            onPress={() => {
              triggerHaptic();
              setLangModalVisible(true);
            }}
            accessibilityLabel={`Language: ${settings.language.name}. Tap to change`}
          />

          <View style={styles.divider} />

          {/* Voice Speed */}
          <View style={styles.settingRow}>
            <View style={styles.settingIcon}>
              <MaterialCommunityIcons
                name="speedometer"
                size={20}
                color={Colors.primary}
              />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>Voice Speed</Text>
              <Text style={styles.settingSubtitle}>
                Current: {settings.voiceSpeed}×
              </Text>
            </View>
          </View>
          <View style={styles.speedOptions}>
            {SPEED_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                style={[
                  styles.speedChip,
                  settings.voiceSpeed === opt.value && styles.speedChipActive,
                ]}
                onPress={() => handleSpeedSelect(opt.value)}
                accessibilityLabel={`Voice speed ${opt.label}`}
                accessibilityRole="radio"
                accessibilityState={{
                  selected: settings.voiceSpeed === opt.value,
                }}
              >
                <Text
                  style={[
                    styles.speedChipText,
                    settings.voiceSpeed === opt.value &&
                      styles.speedChipTextActive,
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.divider} />

          {/* Narrative Verbosity */}
          <View style={styles.settingRow}>
            <View style={styles.settingIcon}>
              <Ionicons
                name="document-text-outline"
                size={20}
                color={Colors.primary}
              />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>Narrative Verbosity</Text>
              <Text style={styles.settingSubtitle}>
                Controls description detail level
              </Text>
            </View>
          </View>
          <View style={{ paddingHorizontal: 16, paddingBottom: 14 }}>
            <ChipToggleRow<VerbosityLevel>
              options={[
                {
                  label: "Concise",
                  value: "concise",
                  description: "One-line headlines",
                },
                {
                  label: "Descriptive",
                  value: "descriptive",
                  description: "Rich storyteller",
                },
              ]}
              selected={settings.narrativeVerbosity}
              onSelect={handleVerbositySelect}
            />
          </View>

          <View style={styles.divider} />

          {/* Voice Personality */}
          <View style={styles.settingRow}>
            <View style={styles.settingIcon}>
              <Ionicons name="mic-outline" size={20} color={Colors.primary} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>Voice Personality</Text>
              <Text style={styles.settingSubtitle}>Tone of the narrator</Text>
            </View>
          </View>
          <View style={{ paddingHorizontal: 16, paddingBottom: 14 }}>
            <ChipToggleRow<VoicePersonality>
              options={[
                {
                  label: "Professional",
                  value: "professional",
                  description: "Broadcaster tone",
                },
                {
                  label: "Casual",
                  value: "casual",
                  description: "Conversational",
                },
              ]}
              selected={settings.voicePersonality}
              onSelect={handlePersonalitySelect}
            />
          </View>
        </View>

        {/* ── Accessibility Section ──────────────────────── */}
        <Text style={styles.sectionTitle}>Accessibility</Text>
        <View style={styles.sectionCard}>
          {/* Haptic Feedback */}
          <SettingRow
            icon={
              <MaterialCommunityIcons
                name="vibrate"
                size={20}
                color={Colors.primary}
              />
            }
            label="Haptic Feedback"
            subtitle="Feel vibrations on interactions"
            right={
              <Switch
                value={settings.hapticEnabled}
                onValueChange={handleToggleHaptic}
                trackColor={{ false: Colors.border, true: Colors.primary }}
                thumbColor={
                  settings.hapticEnabled ? Colors.background : Colors.textMuted
                }
                accessibilityLabel="Haptic feedback toggle"
              />
            }
            accessibilityLabel={`Haptic feedback: ${settings.hapticEnabled ? "On" : "Off"}`}
          />

          <View style={styles.divider} />

          {/* Screen Reader Optimization */}
          <SettingRow
            icon={
              <MaterialCommunityIcons
                name="eye-outline"
                size={20}
                color={Colors.primary}
              />
            }
            label="Screen Reader Optimization"
            subtitle="Enhanced VoiceOver / TalkBack support"
            right={
              <Switch
                value={settings.screenReaderOptimized}
                onValueChange={async (val) => {
                  triggerHaptic();
                  await updateScreenReaderOptimized(val);
                }}
                trackColor={{ false: Colors.border, true: Colors.primary }}
                thumbColor={
                  settings.screenReaderOptimized
                    ? Colors.background
                    : Colors.textMuted
                }
                accessibilityLabel="Screen reader optimization toggle"
              />
            }
            accessibilityLabel={`Screen reader optimization: ${settings.screenReaderOptimized ? "On" : "Off"}`}
          />

          <View style={styles.divider} />

          {/* Flashlight Assist */}
          <SettingRow
            icon={
              <Ionicons name="flashlight" size={20} color={Colors.primary} />
            }
            label="Flashlight Assist"
            subtitle="Enable torch while analyzing"
            right={
              <Switch
                value={settings.flashlightAssist}
                onValueChange={async (val) => {
                  triggerHaptic();
                  await updateFlashlightAssist(val);
                }}
                trackColor={{ false: Colors.border, true: Colors.primary }}
                thumbColor={
                  settings.flashlightAssist
                    ? Colors.background
                    : Colors.textMuted
                }
                accessibilityLabel="Flashlight assist toggle"
              />
            }
            accessibilityLabel={`Flashlight assist: ${settings.flashlightAssist ? "On" : "Off"}`}
          />
        </View>

        {/* ── About Section ─────────────────────────────── */}
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.sectionCard}>
          <View style={styles.aboutContent}>
            <View style={styles.appLogoRow}>
              <View style={styles.appLogoCircle}>
                <Ionicons name="scan" size={28} color={Colors.background} />
              </View>
              <View style={styles.appLogoText}>
                <Text style={styles.appName}>Scenescribe</Text>
                <Text style={styles.appVersion}>
                  Live AI Commentator · v2.0
                </Text>
              </View>
            </View>
            <Text style={styles.aboutText}>
              Scenescribe uses advanced AI vision and device motion sensors to
              deliver intelligent, continuous live commentary about your
              surroundings — adapting its detail level to your movement.
            </Text>
            <View style={styles.featureList}>
              {[
                "📡  Continuous Live Mode with auto-loop",
                "🏃  Motion-adaptive description depth",
                "🌍  17 natively-composed languages",
                "🎙️  Professional & Casual narrator styles",
              ].map((f) => (
                <Text key={f} style={styles.featureItem}>
                  {f}
                </Text>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Language Selection Modal */}
      <Modal
        visible={langModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setLangModalVisible(false)}
        accessibilityViewIsModal
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setLangModalVisible(false)}
        />
        <View
          style={[styles.modalSheet, { paddingBottom: insets.bottom + 16 }]}
        >
          <View style={styles.modalHandle} />
          <Text style={styles.modalTitle}>Select Language</Text>
          <Text style={styles.modalSubtitle}>
            AI narration is composed natively in the selected language.
          </Text>
          <FlatList
            data={LANGUAGES}
            keyExtractor={(item) => item.code}
            showsVerticalScrollIndicator={false}
            style={styles.langList}
            renderItem={({ item }) => {
              const isSelected = settings.language.code === item.code;
              return (
                <TouchableOpacity
                  style={[
                    styles.langItem,
                    isSelected && styles.langItemSelected,
                  ]}
                  onPress={() => handleLanguageSelect(item)}
                  accessibilityLabel={`${item.name}${isSelected ? ", selected" : ""}`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                >
                  <Text style={styles.langFlag}>{item.flag}</Text>
                  <Text
                    style={[
                      styles.langName,
                      isSelected && styles.langNameSelected,
                    ]}
                  >
                    {item.name}
                  </Text>
                  {isSelected && (
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color={Colors.primary}
                    />
                  )}
                </TouchableOpacity>
              );
            }}
          />
          <TouchableOpacity
            style={styles.modalCloseBtn}
            onPress={() => setLangModalVisible(false)}
            accessibilityLabel="Close language selector"
            accessibilityRole="button"
          >
            <Text style={styles.modalCloseBtnText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    color: Colors.text,
    fontSize: 28,
    fontWeight: "800",
  },
  headerSubtitle: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: "500",
    marginTop: 2,
  },
  scroll: { flex: 1 },
  scrollContent: { padding: 20 },
  sectionTitle: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 8,
    marginTop: 20,
    marginLeft: 4,
  },
  sectionCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.primaryDim,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  settingContent: { flex: 1 },
  settingLabel: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: "600",
  },
  settingSubtitle: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  settingRight: { marginLeft: 8 },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 64,
  },
  // Speed chips
  speedOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    paddingBottom: 14,
    gap: 8,
  },
  speedChip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceElevated,
  },
  speedChipActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryDim,
  },
  speedChipText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: "600",
  },
  speedChipTextActive: { color: Colors.primary },
  // Chip toggle
  chipRow: {
    flexDirection: "row",
    gap: 8,
  },
  chip: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceElevated,
    alignItems: "center",
  },
  chipActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryDim,
  },
  chipText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: "700",
  },
  chipTextActive: { color: Colors.primary },
  chipSubText: {
    color: Colors.textMuted,
    fontSize: 10,
    marginTop: 2,
    fontWeight: "500",
  },
  chipSubTextActive: { color: "rgba(255,215,0,0.65)" },
  // About
  aboutContent: { padding: 16 },
  appLogoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  appLogoCircle: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  appLogoText: { flex: 1 },
  appName: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: "800",
  },
  appVersion: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 3,
  },
  aboutText: {
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 12,
  },
  featureList: { gap: 6 },
  featureItem: {
    color: Colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  bottomSpacer: { height: 32 },
  // Modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    maxHeight: "78%",
    borderWidth: 1,
    borderColor: Colors.border,
    borderBottomWidth: 0,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: "center",
    marginBottom: 16,
  },
  modalTitle: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 4,
  },
  modalSubtitle: {
    color: Colors.textMuted,
    fontSize: 13,
    marginBottom: 16,
    lineHeight: 18,
  },
  langList: { maxHeight: 420 },
  langItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 3,
  },
  langItemSelected: { backgroundColor: Colors.primaryDim },
  langFlag: { fontSize: 22, marginRight: 14 },
  langName: {
    flex: 1,
    color: Colors.text,
    fontSize: 15,
    fontWeight: "500",
  },
  langNameSelected: { color: Colors.primary, fontWeight: "700" },
  modalCloseBtn: {
    marginTop: 8,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: Colors.surfaceElevated,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalCloseBtnText: {
    color: Colors.textSecondary,
    fontSize: 15,
    fontWeight: "600",
  },
});
