import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef, useState } from "react";
import {
  Animated,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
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
  const [showAdModal, setShowAdModal] = useState(false);
  const [adTimer, setAdTimer] = useState(5);
  const [adDone, setAdDone] = useState(false);
  const [completing, setCompleting] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isAdmob = network === "admob";
  const networkColor = isAdmob ? "#1565C0" : "#7C3AED";
  const networkLabel = isAdmob ? "Watch Reward 1" : "Watch Reward 2";
  const networkSubLabel = isAdmob ? "Daily video task • +1 point" : "Bonus video task • +1 point";
  const networkIcon: keyof typeof Feather.glyphMap = isAdmob ? "play-circle" : "star";
  const remaining = limit - count;
  const full = count >= limit;
  const disabled = !canWatch || full;

  function handlePressIn() {
    Animated.spring(scaleAnim, { toValue: 0.96, useNativeDriver: true }).start();
  }
  function handlePressOut() {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start();
  }

  function startAd() {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setAdTimer(5);
    setAdDone(false);
    setCompleting(false);
    progressAnim.setValue(0);
    setShowAdModal(true);

    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 5000,
      useNativeDriver: false,
    }).start();

    let t = 5;
    timerRef.current = setInterval(() => {
      t -= 1;
      setAdTimer(t);
      if (t <= 0) {
        clearInterval(timerRef.current!);
        setAdDone(true);
      }
    }, 1000);
  }

  async function claimReward() {
    if (!adDone || completing) return;
    setCompleting(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowAdModal(false);
    await onWatch();
    setCompleting(false);
  }

  function closeModal() {
    if (timerRef.current) clearInterval(timerRef.current);
    setShowAdModal(false);
    setAdDone(false);
    setAdTimer(5);
  }

  const buttonBg = disabled ? colors.muted : networkColor;
  const textColor = disabled ? colors.mutedForeground : "#fff";

  return (
    <>
      <Animated.View style={[styles.wrapper, { transform: [{ scale: scaleAnim }] }]}>
        <TouchableOpacity
          onPress={startAd}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={disabled}
          activeOpacity={0.9}
          style={[styles.button, { backgroundColor: buttonBg }]}
        >
          <View style={styles.row}>
            {isOnCooldown ? (
              <Feather name="clock" size={20} color={textColor} />
            ) : full ? (
              <Feather name="check-circle" size={20} color={textColor} />
            ) : (
              <Feather name={networkIcon} size={20} color={textColor} />
            )}
            <View>
              <Text style={[styles.networkName, { color: textColor }]}>{networkLabel}</Text>
              <Text style={[styles.networkSub, { color: textColor, opacity: 0.8 }]}>
                {isOnCooldown
                  ? `Cooldown: ${cooldownRemaining}s`
                  : full
                  ? "Daily limit reached"
                  : networkSubLabel}
              </Text>
            </View>
          </View>
          <View style={[styles.badge, { backgroundColor: "rgba(255,255,255,0.22)" }]}>
            <Text style={styles.badgeText}>{remaining} left</Text>
          </View>
        </TouchableOpacity>
      </Animated.View>

      <Modal visible={showAdModal} animationType="slide" transparent={false} onRequestClose={closeModal}>
        <View style={[styles.adModal, { backgroundColor: "#0A0A0A" }]}>
          <View style={styles.adTopBar}>
            <Text style={styles.adTopLabel}>Reward Video</Text>
            {!adDone && (
              <View style={styles.adCountdownBadge}>
                <Text style={styles.adCountdownText}>{adTimer}s</Text>
              </View>
            )}
            {adDone && (
              <TouchableOpacity onPress={closeModal} style={styles.adCloseBtn}>
                <Feather name="x" size={18} color="#fff" />
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.adContent}>
            <View style={[styles.adNetworkBadge, { backgroundColor: networkColor }]}>
              <Feather name={networkIcon} size={28} color="#fff" />
              <Text style={styles.adNetworkText}>{networkLabel}</Text>
            </View>

            <View style={styles.adScreen}>
              <Feather name="film" size={60} color="rgba(255,255,255,0.15)" />
              <Text style={styles.adScreenTitle}>Reward Video</Text>
              <Text style={styles.adScreenSub}>
                {adDone ? "Video complete! Collect your reward below." : `Video playing... ${adTimer}s remaining`}
              </Text>
            </View>
          </View>

          <View style={styles.adProgressWrap}>
            <Animated.View
              style={[
                styles.adProgressBar,
                {
                  backgroundColor: networkColor,
                  width: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] }),
                },
              ]}
            />
          </View>

          <View style={styles.adBottom}>
            <TouchableOpacity
              style={[
                styles.collectBtn,
                {
                  backgroundColor: adDone ? "#10B981" : "rgba(255,255,255,0.1)",
                  opacity: adDone ? 1 : 0.5,
                },
              ]}
              onPress={claimReward}
              disabled={!adDone || completing}
              activeOpacity={0.85}
            >
              <Feather name={adDone ? "gift" : "lock"} size={20} color="#fff" />
              <Text style={styles.collectBtnText}>
                {completing ? "Claiming..." : adDone ? "Collect +1 Point" : `Watch ${adTimer}s more`}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginVertical: 5 },
  button: {
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  networkName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  networkSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  badge: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: { color: "#fff", fontSize: 12, fontFamily: "Inter_500Medium" },
  adModal: { flex: 1 },
  adTopBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 56,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  adTopLabel: { color: "rgba(255,255,255,0.5)", fontSize: 12, fontFamily: "Inter_500Medium" },
  adCountdownBadge: {
    backgroundColor: "rgba(255,255,255,0.12)",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  adCountdownText: { color: "#fff", fontSize: 13, fontFamily: "Inter_600SemiBold" },
  adCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  adContent: { flex: 1, alignItems: "center", justifyContent: "center", gap: 32, padding: 24 },
  adNetworkBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 30,
  },
  adNetworkText: { color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
  adScreen: {
    width: "100%",
    aspectRatio: 1.6,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 24,
  },
  adScreenTitle: { color: "rgba(255,255,255,0.6)", fontSize: 16, fontFamily: "Inter_600SemiBold" },
  adScreenSub: {
    color: "rgba(255,255,255,0.4)",
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  adProgressWrap: { height: 4, backgroundColor: "rgba(255,255,255,0.1)", marginHorizontal: 0 },
  adProgressBar: { height: "100%", borderRadius: 2 },
  adBottom: { padding: 24, paddingBottom: 40 },
  collectBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 56,
    borderRadius: 16,
  },
  collectBtnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
