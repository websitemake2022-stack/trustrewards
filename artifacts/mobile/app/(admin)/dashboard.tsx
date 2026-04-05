import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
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
import { User } from "@/context/AuthContext";

const ALL_USERS_KEY = "trust_rewards_all_users";
const POINTS_PER_USD = 333.33;

export default function AdminDashboard() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { logout } = useAuth();
  const { allWithdrawals, totalPaidToday, totalPaidThisMonth } = useWithdrawals();
  const [allUsers, setAllUsers] = useState<User[]>([]);

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    try {
      const stored = await AsyncStorage.getItem(ALL_USERS_KEY);
      if (stored) setAllUsers(JSON.parse(stored));
    } catch {}
  }

  async function handleLogout() {
    await logout();
    router.replace("/login");
  }

  const pendingWithdrawals = allWithdrawals.filter((w) => w.status === "pending");
  const approvedWithdrawals = allWithdrawals.filter((w) => w.status === "approved");
  const paidWithdrawals = allWithdrawals.filter((w) => w.status === "paid");
  const totalWithdrawnUsd = paidWithdrawals.reduce((s, w) => s + w.amountUsd, 0);
  const totalPointsInSystem = allUsers.reduce((s, u) => s + (u.points || 0), 0);
  const totalAdsCompleted = allUsers.reduce((s, u) => s + (u.adsTotal || 0), 0);
  const activeToday = allUsers.filter((u) => (u.adsToday || 0) > 0).length;

  const stats = [
    {
      label: "Registered Users",
      value: allUsers.length.toString(),
      icon: "users" as const,
      color: colors.primary,
    },
    {
      label: "Active Today",
      value: activeToday.toString(),
      icon: "activity" as const,
      color: "#10B981",
    },
    {
      label: "Pending Requests",
      value: (pendingWithdrawals.length + approvedWithdrawals.length).toString(),
      icon: "clock" as const,
      color: "#F59E0B",
    },
    {
      label: "Total Paid Out",
      value: `$${totalWithdrawnUsd.toFixed(0)}`,
      icon: "check-circle" as const,
      color: "#10B981",
    },
    {
      label: "Total Points",
      value: totalPointsInSystem.toLocaleString(),
      icon: "star" as const,
      color: "#F59E0B",
    },
    {
      label: "Ads Completed",
      value: totalAdsCompleted.toLocaleString(),
      icon: "play-circle" as const,
      color: "#8B5CF6",
    },
  ];

  const navItems = [
    {
      icon: "users" as const,
      label: "User Management",
      route: "/(admin)/users" as const,
      desc: `${allUsers.length} registered users`,
      badge: allUsers.length,
    },
    {
      icon: "send" as const,
      label: "Withdrawals",
      route: "/(admin)/withdrawals" as const,
      desc: `${pendingWithdrawals.length} pending approval`,
      badge: pendingWithdrawals.length,
    },
    {
      icon: "play-circle" as const,
      label: "Ad Network Config",
      route: "/(admin)/ads-config" as const,
      desc: "Configure AdMob & Unity Ads settings",
      badge: 0,
    },
  ];

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 20,
          paddingBottom: 40,
        },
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
          <View
            key={s.label}
            style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <View style={[styles.statIcon, { backgroundColor: s.color + "18" }]}>
              <Feather name={s.icon} size={18} color={s.color} />
            </View>
            <Text style={[styles.statValue, { color: colors.foreground }]}>{s.value}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
          </View>
        ))}
      </View>

      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Management</Text>
      {navItems.map(({ icon, label, route, desc, badge }) => (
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
          {badge > 0 && (
            <View style={[styles.badgePill, { backgroundColor: badge > 0 ? "#EF4444" : colors.muted }]}>
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          )}
          <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 12 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 4,
  },
  adminLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  logoutBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  statCard: {
    width: "47%",
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 6,
    alignItems: "flex-start",
  },
  statIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: { fontSize: 20, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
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
  badgePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  badgeText: { color: "#fff", fontSize: 12, fontFamily: "Inter_600SemiBold" },
});
