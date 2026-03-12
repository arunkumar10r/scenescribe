import { useState, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Language, DEFAULT_LANGUAGE, LANGUAGES } from "@/constants/languages";

const STORAGE_KEYS = {
  LANGUAGE: "@scenescribe/language",
  HAPTIC_ENABLED: "@scenescribe/haptic_enabled",
  VOICE_SPEED: "@scenescribe/voice_speed",
  SCREEN_READER_OPT: "@scenescribe/screen_reader_opt",
  FLASHLIGHT_ASSIST: "@scenescribe/flashlight_assist",
};

export interface Settings {
  language: Language;
  hapticEnabled: boolean;
  voiceSpeed: number;
  screenReaderOptimized: boolean;
  flashlightAssist: boolean;
}

const DEFAULT_SETTINGS: Settings = {
  language: DEFAULT_LANGUAGE,
  hapticEnabled: true,
  voiceSpeed: 1.0,
  screenReaderOptimized: true,
  flashlightAssist: false,
};

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const [langCode, haptic, speed, srOpt, flash] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.LANGUAGE),
        AsyncStorage.getItem(STORAGE_KEYS.HAPTIC_ENABLED),
        AsyncStorage.getItem(STORAGE_KEYS.VOICE_SPEED),
        AsyncStorage.getItem(STORAGE_KEYS.SCREEN_READER_OPT),
        AsyncStorage.getItem(STORAGE_KEYS.FLASHLIGHT_ASSIST),
      ]);

      const savedLanguage = langCode
        ? (LANGUAGES.find((l) => l.code === langCode) ?? DEFAULT_LANGUAGE)
        : DEFAULT_LANGUAGE;

      setSettings({
        language: savedLanguage,
        hapticEnabled: haptic !== null ? haptic === "true" : true,
        voiceSpeed: speed !== null ? parseFloat(speed) : 1.0,
        screenReaderOptimized: srOpt !== null ? srOpt === "true" : true,
        flashlightAssist: flash !== null ? flash === "true" : false,
      });
    } catch (error) {
      console.error("Failed to load settings:", error);
    } finally {
      setIsLoaded(true);
    }
  };

  const updateLanguage = useCallback(async (language: Language) => {
    setSettings((prev) => ({ ...prev, language }));
    await AsyncStorage.setItem(STORAGE_KEYS.LANGUAGE, language.code);
  }, []);

  const updateHapticEnabled = useCallback(async (enabled: boolean) => {
    setSettings((prev) => ({ ...prev, hapticEnabled: enabled }));
    await AsyncStorage.setItem(STORAGE_KEYS.HAPTIC_ENABLED, String(enabled));
  }, []);

  const updateVoiceSpeed = useCallback(async (speed: number) => {
    setSettings((prev) => ({ ...prev, voiceSpeed: speed }));
    await AsyncStorage.setItem(STORAGE_KEYS.VOICE_SPEED, String(speed));
  }, []);

  const updateScreenReaderOptimized = useCallback(async (enabled: boolean) => {
    setSettings((prev) => ({ ...prev, screenReaderOptimized: enabled }));
    await AsyncStorage.setItem(STORAGE_KEYS.SCREEN_READER_OPT, String(enabled));
  }, []);

  const updateFlashlightAssist = useCallback(async (enabled: boolean) => {
    setSettings((prev) => ({ ...prev, flashlightAssist: enabled }));
    await AsyncStorage.setItem(STORAGE_KEYS.FLASHLIGHT_ASSIST, String(enabled));
  }, []);

  return {
    settings,
    isLoaded,
    updateLanguage,
    updateHapticEnabled,
    updateVoiceSpeed,
    updateScreenReaderOptimized,
    updateFlashlightAssist,
  };
}
