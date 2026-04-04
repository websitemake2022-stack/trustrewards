import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef, useState } from "react";
import { ActivityIndicator, Animated, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface AdWatchButtonProps {
  network: "admob" | "unity";
  count: number;
  limit: number;
  canWatch: boolean;
  cooldownRemaining: number;
  isOnCooldown: boolean;
  onWatch: () => Promise<void>;
}

export function AdWatchButton({
  network,
  count,
  limit,
  canWatch,
  cooldownRemaining,
  isOnCooldown,
  onWatch,
}: AdWatchButtonProps) {
  const colors = useColors();
  const [watching, setWatching] = useState(false);
  const [progress, setProgress] = useState(0);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const isAdmob = network === "admob";
  const networkColor = isAdmob ? "#4285F4" : "#222C4B";
  const networkLabel = isAdmob ? "Google AdMob" : "Unity Ads";
  const networkIcon: keyof typeof Feather.glyphMap = isAdmob ? "play-circle" : "zap";
  const remaining = limit - count;
  const full = count >= limit;
  const disabled = !canWatch || full || watching;

  async function handlePress() {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setWatching(true);
    setProgress(0);

    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 1) { clearInterval(interval); return 1; }
        return p + 0.033;
      });
    }, 100);

    await new Promise((res) => setTimeout(res, 3000));
    clearInterval(interval);
    setProgress(1);

    await onWatch();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setWatching(false);
    setProgress(0);
  }

  function handlePressIn() {
    Animated.spring(scaleAnim, { toValue: 0.96, useNativeDriver: true }).start();
  }

  function handlePressOut() {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start();
  }

  const buttonBg = disabled ? colors.muted : networkColor;

  return (
    <Animated.View style={[styles.wrapper, { transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        activeOpacity={0.9}
        style={[styles.button, { backgroundColor: buttonBg }]}
      >
        {watching ? (
          <View style={styles.row}>
            <ActivityIndicator color="#fff" size="small" />
            <Text style={styles.btnText}>Watching... {Math.round(progress * 100)}%</Text>
          </View>
        ) : isOnCooldown ? (
          <View style={styles.row}>
            <Feather name="clock" size={18} color="#fff" />
            <Text style={styles.btnText}>Cooldown {cooldownRemaining}s</Text>
          </View>
        ) : full ? (
          <View style={styles.row}>
            <Feather name="check-circle" size={18} color="#fff" />
            <Text style={styles.btnText}>Daily limit reached</Text>
          </View>
        ) : (
          <View style={styles.row}>
            <Feather name={networkIcon} size={18} color="#fff" />
            <Text style={styles.btnText}>Watch {networkLabel}</Text>
          </View>
        )}
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{remaining} left</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginVertical: 6 },
  button: {
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  btnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
  badge: {
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: { color: "#fff", fontSize: 12, fontFamily: "Inter_500Medium" },
});
