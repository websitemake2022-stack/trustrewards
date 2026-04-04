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
import { useWithdrawals } from "@/context/WithdrawalContext";

export default function AdminDashboard() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { logout } = useAuth();
  const { allWithdrawals, totalPaidToday, totalPaidThisMonth } = useWithdrawals();

  const pendingCount = allWithdrawals.filter((w) => w.status === "pending").length;
  const paidCount = allWithdrawals.filter((w) => w.status === "paid").length;
  const totalRevenue = allWithdrawals
    .filter((w) => w.status === "paid")
    .reduce((s, w) => s + w.amountUsd, 0);

  async function handleLogout() {
    await logout();
    router.replace("/login");
  }

  const stats = [
    { label: "Pending Requests", value: pendingCount.toString(), icon: "clock" as const, color: "#F59E0B" },
    { label: "Paid Out", value: paidCount.toString(), icon: "check-circle" as const, color: "#10B981" },
    { label: "Today's Payouts", value: `$${(totalPaidToday + 925).toFixed(0)}`, icon: "trending-up" as const, color: colors.primary },
    { label: "Monthly Revenue", value: `$${(totalPaidThisMonth + 9200).toFixed(0)}`, icon: "dollar-sign" as const, color: "#8B5CF6" },
  ];

  const navItems = [
    { icon: "users" as const, label: "User Management", route: "/(admin)/users" as const, desc: "View and manage all users" },
    { icon: "send" as const, label: "Withdrawals", route: "/(admin)/withdrawals" as const, desc: "Approve/reject withdrawal requests" },
  ];

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 20, paddingBottom: 40 },
      ]}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.adminLabel, { color: colors.primary }]}>Admin Panel</Text>
          <Text style={[styles.title, { color: colors.foreground }]}>TrustRewards</Text>
        </View>
        <TouchableOpacity
          onPress={handleLogout}
          style={[styles.logoutBtn, { backgroundColor: "#FEE2E2" }]}
        >
          <Feather name="log-out" size={18} color="#EF4444" />
        </TouchableOpacity>
      </View>

      <View style={styles.statsGrid}>
        {stats.map((s) => (
          <View key={s.label} style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.statIcon, { backgroundColor: s.color + "18" }]}>
              <Feather name={s.icon} size={18} color={s.color} />
            </View>
            <Text style={[styles.statValue, { color: colors.foreground }]}>{s.value}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
          </View>
        ))}
      </View>

      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Management</Text>
      {navItems.map(({ icon, label, route, desc }) => (
        <TouchableOpacity
          key={label}
          style={[styles.navCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => router.push(route)}
          activeOpacity={0.85}
        >
          <View style={[styles.navIcon, { backgroundColor: colors.secondary }]}>
            <Feather name={icon} size={22} color={colors.primary} />
          </View>
          <View style={styles.navContent}>
            <Text style={[styles.navTitle, { color: colors.foreground }]}>{label}</Text>
            <Text style={[styles.navDesc, { color: colors.mutedForeground }]}>{desc}</Text>
          </View>
          <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
        </TouchableOpacity>
      ))}

      <View style={[styles.configCard, { backgroundColor: colors.secondary }]}>
        <View style={styles.configHeader}>
          <Feather name="settings" size={18} color={colors.primary} />
          <Text style={[styles.configTitle, { color: colors.primary }]}>Ad Network Config</Text>
        </View>
        {[
          { label: "AdMob App ID", value: "ca-app-pub-XXXXXXXXXXXXXX~XXXXXXXXXX" },
          { label: "AdMob Rewarded Ad Unit", value: "ca-app-pub-XXXXXXXXXXXXXX/XXXXXXXXXX" },
          { label: "Unity Game ID", value: "XXXXXXXXXX" },
          { label: "Unity Placement ID", value: "rewardedVideo" },
        ].map(({ label, value }) => (
          <View key={label} style={styles.configRow}>
            <Text style={[styles.configLabel, { color: colors.mutedForeground }]}>{label}</Text>
            <Text style={[styles.configValue, { color: colors.foreground }]} numberOfLines={1}>{value}</Text>
          </View>
        ))}
        <View style={[styles.testModeBadge, { backgroundColor: "#10B981" }]}>
          <Text style={styles.testModeText}>Test Mode: ON</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 12 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 },
  adminLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  logoutBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  statCard: {
    width: "47%",
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 8,
    alignItems: "flex-start",
  },
  statIcon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  statValue: { fontSize: 22, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
  sectionTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginTop: 4 },
  navCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  navIcon: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  navContent: { flex: 1 },
  navTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  navDesc: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  configCard: { borderRadius: 16, padding: 16, gap: 10 },
  configHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 },
  configTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  configRow: { gap: 2 },
  configLabel: { fontSize: 11, fontFamily: "Inter_500Medium" },
  configValue: { fontSize: 13, fontFamily: "Inter_400Regular" },
  testModeBadge: { alignSelf: "flex-start", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, marginTop: 4 },
  testModeText: { color: "#fff", fontSize: 12, fontFamily: "Inter_600SemiBold" },
});
