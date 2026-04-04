import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { User } from "@/context/AuthContext";

const ALL_USERS_KEY = "trust_rewards_all_users";

const SAMPLE_USERS: User[] = [
  {
    id: "s1", email: "ravi.kumar@gmail.com", name: "Ravi Kumar", upiId: "ravi@upi",
    points: 450, targetAmount: 6666, role: "user", adsToday: 12, adsTotal: 450,
    referralCode: "TRKU4210", createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
  },
  {
    id: "s2", email: "priya.sharma@gmail.com", name: "Priya Sharma", upiId: "priya@upi",
    points: 1200, targetAmount: 3333, role: "user", adsToday: 45, adsTotal: 1200,
    referralCode: "TRSH6789", createdAt: new Date(Date.now() - 14 * 86400000).toISOString(),
  },
  {
    id: "s3", email: "amit.verma@gmail.com", name: "Amit Verma", upiId: "amit@upi",
    points: 2500, targetAmount: 6666, role: "user", adsToday: 60, adsTotal: 2500,
    referralCode: "TRVE2109", createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
  },
];

export default function AdminUsers() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    try {
      const stored = await AsyncStorage.getItem(ALL_USERS_KEY);
      const saved: User[] = stored ? JSON.parse(stored) : [];
      setUsers([...SAMPLE_USERS, ...saved]);
    } catch {
      setUsers(SAMPLE_USERS);
    }
  }

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.upiId.toLowerCase().includes(search.toLowerCase())
  );

  const POINTS_PER_USD = 333.33;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
            paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 12,
          },
        ]}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Users</Text>
        <View style={[styles.countBadge, { backgroundColor: colors.secondary }]}>
          <Text style={[styles.countText, { color: colors.primary }]}>{users.length}</Text>
        </View>
      </View>

      <View style={[styles.searchWrap, { backgroundColor: colors.input, borderColor: colors.border }]}>
        <Feather name="search" size={16} color={colors.mutedForeground} />
        <TextInput
          style={[styles.searchInput, { color: colors.foreground }]}
          placeholder="Search by name, email, or UPI..."
          placeholderTextColor={colors.mutedForeground}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch("")}>
            <Feather name="x" size={16} color={colors.mutedForeground} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Feather name="users" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No users found</Text>
          </View>
        ) : (
          filtered.map((u) => (
            <View key={u.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.cardTop}>
                <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                  <Text style={styles.avatarText}>{u.name[0]}</Text>
                </View>
                <View style={styles.userInfo}>
                  <Text style={[styles.userName, { color: colors.foreground }]}>{u.name}</Text>
                  <Text style={[styles.userPhone, { color: colors.mutedForeground }]}>{u.email}</Text>
                  <Text style={[styles.userUpi, { color: colors.mutedForeground }]}>{u.upiId}</Text>
                </View>
                <View>
                  <Text style={[styles.points, { color: colors.primary }]}>{u.points.toLocaleString()}</Text>
                  <Text style={[styles.pointsLabel, { color: colors.mutedForeground }]}>points</Text>
                  <Text style={[styles.earnings, { color: "#10B981" }]}>
                    ${(u.points / POINTS_PER_USD).toFixed(2)}
                  </Text>
                </View>
              </View>
              <View style={styles.statsRow}>
                <View style={[styles.statItem, { backgroundColor: colors.muted }]}>
                  <Text style={[styles.statVal, { color: colors.foreground }]}>{u.adsToday}</Text>
                  <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>Today</Text>
                </View>
                <View style={[styles.statItem, { backgroundColor: colors.muted }]}>
                  <Text style={[styles.statVal, { color: colors.foreground }]}>{u.adsTotal}</Text>
                  <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>Total Ads</Text>
                </View>
                <View style={[styles.statItem, { backgroundColor: colors.muted }]}>
                  <Text style={[styles.statVal, { color: colors.foreground }]}>{u.referralCode}</Text>
                  <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>Code</Text>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, fontSize: 18, fontFamily: "Inter_600SemiBold" },
  countBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  countText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    margin: 16,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  searchInput: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular" },
  list: { paddingHorizontal: 16, paddingBottom: 40, gap: 10 },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 16, fontFamily: "Inter_500Medium" },
  card: { borderRadius: 16, borderWidth: 1, padding: 14, gap: 12 },
  cardTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#fff", fontSize: 18, fontFamily: "Inter_700Bold" },
  userInfo: { flex: 1 },
  userName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  userPhone: { fontSize: 12, fontFamily: "Inter_400Regular" },
  userUpi: { fontSize: 12, fontFamily: "Inter_400Regular", color: "#6B7280" },
  points: { fontSize: 18, fontFamily: "Inter_700Bold", textAlign: "right" },
  pointsLabel: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "right" },
  earnings: { fontSize: 13, fontFamily: "Inter_600SemiBold", textAlign: "right" },
  statsRow: { flexDirection: "row", gap: 8 },
  statItem: { flex: 1, borderRadius: 10, padding: 8, alignItems: "center" },
  statVal: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  statLbl: { fontSize: 10, fontFamily: "Inter_400Regular" },
});
