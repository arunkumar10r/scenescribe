import React, { createContext, useContext, ReactNode } from "react";
import { useSettings, Settings } from "@/hooks/useSettings";
import { useHistory, NarrationEntry } from "@/hooks/useHistory";
import { Language } from "@/constants/languages";
import type { VerbosityLevel, VoicePersonality } from "@/utils/buildPrompt";

interface AppContextType {
  settings: Settings;
  isSettingsLoaded: boolean;
  updateLanguage: (language: Language) => Promise<void>;
  updateHapticEnabled: (enabled: boolean) => Promise<void>;
  updateVoiceSpeed: (speed: number) => Promise<void>;
  updateScreenReaderOptimized: (enabled: boolean) => Promise<void>;
  updateFlashlightAssist: (enabled: boolean) => Promise<void>;
  updateNarrativeVerbosity: (verbosity: VerbosityLevel) => Promise<void>;
  updateVoicePersonality: (personality: VoicePersonality) => Promise<void>;
  history: NarrationEntry[];
  isHistoryLoaded: boolean;
  addEntry: (
    description: string,
    languageCode: string,
    languageName: string
  ) => Promise<NarrationEntry>;
  clearHistory: () => Promise<void>;
  removeEntry: (id: string) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const {
    settings,
    isLoaded: isSettingsLoaded,
    updateLanguage,
    updateHapticEnabled,
    updateVoiceSpeed,
    updateScreenReaderOptimized,
    updateFlashlightAssist,
    updateNarrativeVerbosity,
    updateVoicePersonality,
  } = useSettings();

  const {
    history,
    isLoaded: isHistoryLoaded,
    addEntry,
    clearHistory,
    removeEntry,
    toggleFavorite,
  } = useHistory();

  return (
    <AppContext.Provider
      value={{
        settings,
        isSettingsLoaded,
        updateLanguage,
        updateHapticEnabled,
        updateVoiceSpeed,
        updateScreenReaderOptimized,
        updateFlashlightAssist,
        updateNarrativeVerbosity,
        updateVoicePersonality,
        history,
        isHistoryLoaded,
        addEntry,
        clearHistory,
        removeEntry,
        toggleFavorite,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used within AppProvider");
  return ctx;
}
