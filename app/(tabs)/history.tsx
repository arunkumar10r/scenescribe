import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
  ActivityIndicator,
} from "react-native";
import * as Speech from "expo-speech";
import * as Haptics from "expo-haptics";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppContext } from "@/hooks/useAppContext";
import { NarrationEntry } from "@/hooks/useHistory";
import { Colors } from "@/constants/theme";

function formatTimestamp(ts: number): string {
  const date = new Date(ts);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

interface HistoryItemProps {
  entry: NarrationEntry;
  onReplay: (entry: NarrationEntry) => void;
  onDelete: (id: string) => void;
  isReplaying: boolean;
  hapticEnabled: boolean;
  voiceSpeed: number;
}

function HistoryItem({
  entry,
  onReplay,
  onDelete,
  isReplaying,
  hapticEnabled,
  voiceSpeed,
}: HistoryItemProps) {
  return (
    <View
      style={styles.historyCard}
      accessible={true}
      accessibilityLabel={`Narration from ${formatTimestamp(entry.timestamp)}: ${entry.description}`}
    >
      <View style={styles.cardHeader}>
        <View style={styles.cardMeta}>
          <Ionicons
            name="time-outline"
            size={13}
            color={Colors.textMuted}
            style={styles.metaIcon}
          />
          <Text style={styles.timestampText}>{formatTimestamp(entry.timestamp)}</Text>
          <View style={styles.langBadge}>
            <Text style={styles.langBadgeText}>{entry.languageName}</Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => onDelete(entry.id)}
          style={styles.deleteBtn}
          accessibilityLabel="Delete this narration"
          accessibilityRole="button"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="trash-outline" size={16} color={Colors.textMuted} />
        </TouchableOpacity>
      </View>

      <Text style={styles.descriptionText} numberOfLines={4}>
        {entry.description}
      </Text>

      <TouchableOpacity
        style={[styles.replayBtn, isReplaying && styles.replayBtnActive]}
        onPress={() => onReplay(entry)}
        accessibilityLabel={isReplaying ? "Stop narration" : "Replay narration"}
        accessibilityRole="button"
      >
        <Ionicons
          name={isReplaying ? "stop-circle" : "play-circle"}
          size={18}
          color={isReplaying ? Colors.background : Colors.primary}
        />
        <Text
          style={[styles.replayBtnText, isReplaying && styles.replayBtnTextActive]}
        >
          {isReplaying ? "Stop" : "Replay"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const { history, isHistoryLoaded, clearHistory, removeEntry, settings } =
    useAppContext();
  const [replayingId, setReplayingId] = useState<string | null>(null);

  const handleReplay = useCallback(
    async (entry: NarrationEntry) => {
      if (settings.hapticEnabled) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }

      if (replayingId === entry.id) {
        // Stop
        await Speech.stop();
        setReplayingId(null);
        return;
      }

      // Stop any current speech
      await Speech.stop();
      setReplayingId(entry.id);

      Speech.speak(entry.description, {
        language: settings.language.speechCode,
        rate: settings.voiceSpeed,
        pitch: 1.0,
        onDone: () => setReplayingId(null),
        onError: () => setReplayingId(null),
      });
    },
    [replayingId, settings]
  );

  const handleDelete = useCallback(
    (id: string) => {
      if (settings.hapticEnabled) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      if (replayingId === id) {
        Speech.stop();
        setReplayingId(null);
      }
      removeEntry(id);
    },
    [removeEntry, replayingId, settings.hapticEnabled]
  );

  const handleClearAll = useCallback(() => {
    Alert.alert(
      "Clear History",
      "Are you sure you want to delete all narration history? This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All",
          style: "destructive",
          onPress: async () => {
            await Speech.stop();
            setReplayingId(null);
            if (settings.hapticEnabled) {
              Haptics.notificationAsync(
                Haptics.NotificationFeedbackType.Warning
              );
            }
            clearHistory();
          },
        },
      ]
    );
  }, [clearHistory, settings.hapticEnabled]);

  const renderItem = ({ item }: { item: NarrationEntry }) => (
    <HistoryItem
      entry={item}
      onReplay={handleReplay}
      onDelete={handleDelete}
      isReplaying={replayingId === item.id}
      hapticEnabled={settings.hapticEnabled}
      voiceSpeed={settings.voiceSpeed}
    />
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle} accessibilityRole="header">
            History
          </Text>
          <Text style={styles.headerSubtitle}>
            {history.length} narration{history.length !== 1 ? "s" : ""}
          </Text>
        </View>
        {history.length > 0 && (
          <TouchableOpacity
            style={styles.clearBtn}
            onPress={handleClearAll}
            accessibilityLabel="Clear all history"
            accessibilityRole="button"
          >
            <Ionicons name="trash" size={15} color={Colors.error} />
            <Text style={styles.clearBtnText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Content */}
      {!isHistoryLoaded ? (
        <View style={styles.centerContent}>
          <ActivityIndicator color={Colors.primary} size="large" />
        </View>
      ) : history.length === 0 ? (
        <View style={styles.centerContent}>
          <MaterialCommunityIcons
            name="history"
            size={72}
            color={Colors.textMuted}
          />
          <Text style={styles.emptyTitle}>No Narrations Yet</Text>
          <Text style={styles.emptyText}>
            Tap &ldquo;Analyze &amp; Narrate&rdquo; on the Camera screen to start
            building your history.
          </Text>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          accessibilityLabel="Narration history list"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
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
  clearBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.error,
  },
  clearBtnText: {
    color: Colors.error,
    fontSize: 13,
    fontWeight: "600",
    marginLeft: 5,
  },
  centerContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  emptyTitle: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: "700",
    marginTop: 20,
    marginBottom: 10,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  historyCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  cardMeta: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  metaIcon: {
    marginRight: 4,
  },
  timestampText: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: "500",
  },
  langBadge: {
    backgroundColor: Colors.primaryDim,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginLeft: 8,
  },
  langBadgeText: {
    color: Colors.primary,
    fontSize: 10,
    fontWeight: "600",
  },
  deleteBtn: {
    padding: 4,
  },
  descriptionText: {
    color: Colors.text,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 12,
  },
  replayBtn: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  replayBtnActive: {
    backgroundColor: Colors.primary,
  },
  replayBtnText: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: "700",
    marginLeft: 6,
  },
  replayBtnTextActive: {
    color: Colors.background,
  },
});
