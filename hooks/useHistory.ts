import { useState, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const HISTORY_KEY = "@scenescribe/history";
const MAX_HISTORY = 50;

export interface NarrationEntry {
  id: string;
  timestamp: number;
  description: string;
  languageCode: string;
  languageName: string;
  isFavorite?: boolean;
}

export function useHistory() {
  const [history, setHistory] = useState<NarrationEntry[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const stored = await AsyncStorage.getItem(HISTORY_KEY);
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (error) {
      console.error("Failed to load history:", error);
    } finally {
      setIsLoaded(true);
    }
  };

  const addEntry = useCallback(
    async (
      description: string,
      languageCode: string,
      languageName: string
    ) => {
      const entry: NarrationEntry = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        timestamp: Date.now(),
        description,
        languageCode,
        languageName,
      };

      setHistory((prev) => {
        const updated = [entry, ...prev].slice(0, MAX_HISTORY);
        AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated)).catch(
          console.error
        );
        return updated;
      });

      return entry;
    },
    []
  );

  const clearHistory = useCallback(async () => {
    setHistory([]);
    await AsyncStorage.removeItem(HISTORY_KEY);
  }, []);

  const removeEntry = useCallback(async (id: string) => {
    setHistory((prev) => {
      const updated = prev.filter((e) => e.id !== id);
      AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated)).catch(
        console.error
      );
      return updated;
    });
  }, []);

  const toggleFavorite = useCallback(async (id: string) => {
    setHistory((prev) => {
      const updated = prev.map((e) =>
        e.id === id ? { ...e, isFavorite: !e.isFavorite } : e
      );
      AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated)).catch(
        console.error
      );
      return updated;
    });
  }, []);

  return {
    history,
    isLoaded,
    addEntry,
    clearHistory,
    removeEntry,
    toggleFavorite,
  };
}
