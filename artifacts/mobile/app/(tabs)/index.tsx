import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/context/AuthContext";
import { useAds } from "@/context/AdContext";
import { AdWatchButton } from "@/components/AdWatchButton";
import { ProgressBar } from "@/components/ProgressBar";
import { TrustBadge } from "@/components/TrustBadge";
import { WithdrawalFeed } from "@/components/WithdrawalFeed";
import { useWithdrawals } from "@/context/WithdrawalContext";

const POINTS_PER_USD = 333.33;
const MIN_WITHDRAWAL_POINTS = Math.ceil(5 * POINTS_PER_USD);

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { totalPaidToday, totalPaidThisMonth } = useWithdrawals();
  const {
    admobTodayCount,
    unityTodayCount,
    totalTodayCount,
    admobLimit,
    unityLimit,
    cooldownRemaining,
    isOnCooldown,
    canWatchAdmob,
    canWatchUnity,
    watchAd,
  } = useAds();

  const [showModal, setShowModal] = useState(false);
  const [watchingNetwork, setWatchingNetwork] = useState<"admob" | "unity" | null>(null);

  if (!user) {
    router.replace("/login");
    return null;
  }

  const earningsUsd = user.points / POINTS_PER_USD;
  const targetUsd = user.targetAmount / POINTS_PER_USD;
  const withdrawalProgress = Math.min(1, earningsUsd / 5);
  const targetProgress = Math.min(1, earningsUsd / targetUsd);
  const pointsToWithdraw = Math.max(0, MIN_WITHDRAWAL_POINTS - user.points);
  const totalDailyLimit = admobLimit + unityLimit;

  async function handleWatch(network: "admob" | "unity") {
    const success = await watchAd(network);
    if (!success) {
      Alert.alert("Cannot watch ad", "Daily limit reached or cooldown active.");
    }
  }

  const statCards = [
    {
      icon: "star" as const,
      value: user.points.toLocaleString(),
      label: "Points",
      color: colors.gold,
    },
    {
      icon: "dollar-sign" as const,
      value: `$${earningsUsd.toFixed(2)}`,
      label: "Earnings",
      color: colors.success || "#10B981",
    },
    {
      icon: "play" as const,
      value: `${totalTodayCount}/${totalDailyLimit}`,
      label: "Ads Today",
      color: colors.primary,
    },
    {
      icon: "target" as const,
      value: `${Math.round(targetProgress * 100)}%`,
      label: "Goal",
      color: colors.accent,
    },
  ];

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingBottom: Platform.OS === "web" ? 34 + 84 : 100,
          paddingTop: Platform.OS === "web" ? insets.top + 67 : 16,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topRow}>
        <View>
          <Text style={[styles.greeting, { color: colors.mutedForeground }]}>Welcome back,</Text>
          <Text style={[styles.name, { color: colors.foreground }]}>{user.name}</Text>
        </View>
        <TouchableOpacity
          style={[styles.notifBtn, { backgroundColor: colors.secondary }]}
          onPress={() => router.push("/(tabs)/profile")}
        >
          <Feather name="user" size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={[styles.statsGrid]}>
        {statCards.map((s) => (
          <TrustBadge key={s.label} icon={s.icon} value={s.value} label={s.label} color={s.color} />
        ))}
      </View>

      <View style={[styles.progressCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.progressHeader}>
          <Text style={[styles.progressTitle, { color: colors.foreground }]}>Withdrawal Progress</Text>
          <TouchableOpacity
            onPress={() => router.push("/(tabs)/withdraw")}
            style={[styles.withdrawBtn, { backgroundColor: colors.secondary }]}
          >
            <Text style={[styles.withdrawBtnText, { color: colors.primary }]}>Withdraw</Text>
          </TouchableOpacity>
        </View>
        <Text style={[styles.progressAmount, { color: colors.foreground }]}>
          ${earningsUsd.toFixed(2)}{" "}
          <Text style={{ color: colors.mutedForeground, fontSize: 14, fontFamily: "Inter_400Regular" }}>
            / $5.00 min
          </Text>
        </Text>
        <ProgressBar progress={withdrawalProgress} color={colors.success || "#10B981"} height={10} />
        {pointsToWithdraw > 0 && (
          <Text style={[styles.progressHint, { color: colors.mutedForeground }]}>
            {pointsToWithdraw} more points needed to withdraw
          </Text>
        )}
      </View>

      <View style={[styles.adSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.adHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Daily Reward Tasks</Text>
          <View style={[styles.adBadge, { backgroundColor: colors.secondary }]}>
            <Text style={[styles.adBadgeText, { color: colors.primary }]}>
              {totalTodayCount}/{totalDailyLimit}
            </Text>
          </View>
        </View>
        <Text style={[styles.adSubtitle, { color: colors.mutedForeground }]}>
          Each task earns 1 reward point • 30s cooldown between tasks
        </Text>
        <ProgressBar progress={totalTodayCount / totalDailyLimit} height={6} />
        <View style={styles.adButtons}>
          <AdWatchButton
            network="admob"
            count={admobTodayCount}
            limit={admobLimit}
            canWatch={canWatchAdmob}
            cooldownRemaining={cooldownRemaining}
            isOnCooldown={isOnCooldown}
            onWatch={() => handleWatch("admob")}
          />
          <AdWatchButton
            network="unity"
            count={unityTodayCount}
            limit={unityLimit}
            canWatch={canWatchUnity}
            cooldownRemaining={cooldownRemaining}
            isOnCooldown={isOnCooldown}
            onWatch={() => handleWatch("unity")}
          />
        </View>
      </View>

      <View style={[styles.statsRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.statItem}>
          <Feather name="trending-up" size={18} color={colors.success || "#10B981"} />
          <Text style={[styles.statNum, { color: colors.foreground }]}>
            {Math.floor(totalPaidToday * 20 + 185)}
          </Text>
          <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>Payouts today</Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <View style={styles.statItem}>
          <Feather name="award" size={18} color={colors.gold} />
          <Text style={[styles.statNum, { color: colors.foreground }]}>
            ${(totalPaidThisMonth + 9200).toFixed(0)}
          </Text>
          <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>Paid this month</Text>
        </View>
      </View>

      <WithdrawalFeed />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 12 },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  greeting: { fontSize: 13, fontFamily: "Inter_400Regular" },
  name: { fontSize: 22, fontFamily: "Inter_700Bold" },
  notifBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: -4 },
  progressCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  progressHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  progressTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  withdrawBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20 },
  withdrawBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  progressAmount: { fontSize: 22, fontFamily: "Inter_700Bold" },
  progressHint: { fontSize: 12, fontFamily: "Inter_400Regular" },
  adSection: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  adHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sectionTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  adBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  adBadgeText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  adSubtitle: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },
  adButtons: { gap: 0 },
  statsRow: {
    flexDirection: "row",
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  statItem: { flex: 1, alignItems: "center", gap: 4 },
  statNum: { fontSize: 20, fontFamily: "Inter_700Bold" },
  statLbl: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "center" },
  statDivider: { width: 1, alignSelf: "stretch" },
});
