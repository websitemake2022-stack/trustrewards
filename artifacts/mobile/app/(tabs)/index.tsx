import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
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
  const { user, isLoading } = useAuth();
  const { totalPaidToday, totalPaidThisMonth } = useWithdrawals();
  const {
    admobTodayCount,
    unityTodayCount,
    totalTodayCount,
    admobLimit,
    unityLimit,
    admobCooldown,
    unityCooldown,
    isAdmobOnCooldown,
    isUnityOnCooldown,
    canWatchAdmob,
    canWatchUnity,
    watchAd,
  } = useAds();

  if (isLoading) return null;

  if (!user) {
    router.replace("/login");
    return null;
  }

  const earningsUsd = user.points / POINTS_PER_USD;
  const targetUsd = user.targetAmount / POINTS_PER_USD;
  const withdrawalProgress = Math.min(1, user.points / MIN_WITHDRAWAL_POINTS);
  const targetProgress = Math.min(1, earningsUsd / targetUsd);
  const pointsToWithdraw = Math.max(0, MIN_WITHDRAWAL_POINTS - user.points);
  const totalDailyLimit = admobLimit + unityLimit;

  async function handleWatch(network: "admob" | "unity") {
    await watchAd(network);
  }

  const statCards = [
    {
      icon: "star" as const,
      value: user.points.toLocaleString(),
      label: "Points",
      color: colors.gold || "#F59E0B",
    },
    {
      icon: "dollar-sign" as const,
      value: `$${earningsUsd.toFixed(2)}`,
      label: "Earnings",
      color: "#10B981",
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
      color: "#8B5CF6",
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
          style={[styles.profileBtn, { backgroundColor: colors.secondary }]}
          onPress={() => router.push("/(tabs)/profile")}
        >
          <Text style={[styles.profileInitial, { color: colors.primary }]}>
            {user.name[0]?.toUpperCase()}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsGrid}>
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
        <ProgressBar progress={withdrawalProgress} color="#10B981" height={10} />
        {pointsToWithdraw > 0 ? (
          <Text style={[styles.progressHint, { color: colors.mutedForeground }]}>
            {pointsToWithdraw} more points needed ({(pointsToWithdraw / POINTS_PER_USD).toFixed(2)} USD)
          </Text>
        ) : (
          <Text style={[styles.progressHint, { color: "#10B981" }]}>
            You are eligible to withdraw! Tap Withdraw above.
          </Text>
        )}
      </View>

      <View style={[styles.adSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.adHeader}>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Daily Reward Tasks</Text>
            <Text style={[styles.adSubtitle, { color: colors.mutedForeground }]}>
              Each task earns 1 point • Independent 30s cooldowns
            </Text>
          </View>
          <View style={[styles.adBadge, { backgroundColor: colors.secondary }]}>
            <Text style={[styles.adBadgeText, { color: colors.primary }]}>
              {totalTodayCount}/{totalDailyLimit}
            </Text>
          </View>
        </View>
        <ProgressBar progress={totalTodayCount / totalDailyLimit} height={6} />
        <AdWatchButton
          network="admob"
          count={admobTodayCount}
          limit={admobLimit}
          canWatch={canWatchAdmob}
          cooldownRemaining={admobCooldown}
          isOnCooldown={isAdmobOnCooldown}
          onWatch={() => handleWatch("admob")}
        />
        <AdWatchButton
          network="unity"
          count={unityTodayCount}
          limit={unityLimit}
          canWatch={canWatchUnity}
          cooldownRemaining={unityCooldown}
          isOnCooldown={isUnityOnCooldown}
          onWatch={() => handleWatch("unity")}
        />
        <View style={[styles.pointsTip, { backgroundColor: colors.secondary }]}>
          <Feather name="info" size={13} color={colors.primary} />
          <Text style={[styles.pointsTipText, { color: colors.primary }]}>
            AdMob and Unity Ads have separate cooldowns — you can switch between them!
          </Text>
        </View>
      </View>

      <View style={[styles.earnedCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Your Progress Today</Text>
        <View style={styles.earnedRow}>
          <View style={[styles.earnedItem, { backgroundColor: "#10B98118" }]}>
            <Feather name="star" size={18} color="#10B981" />
            <Text style={[styles.earnedNum, { color: "#10B981" }]}>{user.adsToday}</Text>
            <Text style={[styles.earnedLbl, { color: colors.mutedForeground }]}>Ads Today</Text>
          </View>
          <View style={[styles.earnedItem, { backgroundColor: colors.primary + "18" }]}>
            <Feather name="award" size={18} color={colors.primary} />
            <Text style={[styles.earnedNum, { color: colors.primary }]}>{user.adsTotal}</Text>
            <Text style={[styles.earnedLbl, { color: colors.mutedForeground }]}>Total Ads</Text>
          </View>
          <View style={[styles.earnedItem, { backgroundColor: "#F59E0B18" }]}>
            <Feather name="dollar-sign" size={18} color="#F59E0B" />
            <Text style={[styles.earnedNum, { color: "#F59E0B" }]}>{user.points}</Text>
            <Text style={[styles.earnedLbl, { color: colors.mutedForeground }]}>Points</Text>
          </View>
        </View>
      </View>

      <WithdrawalFeed />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 12 },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  greeting: { fontSize: 13, fontFamily: "Inter_400Regular" },
  name: { fontSize: 22, fontFamily: "Inter_700Bold" },
  profileBtn: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  profileInitial: { fontSize: 18, fontFamily: "Inter_700Bold" },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: -4 },
  progressCard: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 10 },
  progressHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  progressTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  withdrawBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20 },
  withdrawBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  progressAmount: { fontSize: 22, fontFamily: "Inter_700Bold" },
  progressHint: { fontSize: 12, fontFamily: "Inter_400Regular" },
  adSection: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 10 },
  adHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  sectionTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  adBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  adBadgeText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  adSubtitle: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  pointsTip: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 10,
    borderRadius: 10,
  },
  pointsTipText: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },
  earnedCard: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 12 },
  earnedRow: { flexDirection: "row", gap: 10 },
  earnedItem: { flex: 1, borderRadius: 12, padding: 12, alignItems: "center", gap: 4 },
  earnedNum: { fontSize: 22, fontFamily: "Inter_700Bold" },
  earnedLbl: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "center" },
});
