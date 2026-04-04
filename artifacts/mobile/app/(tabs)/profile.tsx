import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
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
import { useAuth } from "@/context/AuthContext";

const POINTS_PER_USD = 333.33;

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, updateUser, logout } = useAuth();
  const [editName, setEditName] = useState(false);
  const [editUpi, setEditUpi] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [upiId, setUpiId] = useState(user?.upiId || "");
  const [targetInput, setTargetInput] = useState(
    user ? ((user.targetAmount / POINTS_PER_USD) as number).toFixed(0) : "20"
  );

  if (!user) return null;

  async function saveName() {
    if (!name.trim()) return;
    await updateUser({ name: name.trim() });
    setEditName(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  async function saveUpi() {
    if (!upiId.trim()) return;
    await updateUser({ upiId: upiId.trim() });
    setEditUpi(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  async function saveTarget() {
    const val = parseFloat(targetInput);
    if (isNaN(val) || val < 5 || val > 50) {
      Alert.alert("Invalid target", "Please set a goal between $5 and $50.");
      return;
    }
    await updateUser({ targetAmount: Math.ceil(val * POINTS_PER_USD) });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  async function handleLogout() {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/login");
        },
      },
    ]);
  }

  const earningsUsd = user.points / POINTS_PER_USD;
  const targetUsd = user.targetAmount / POINTS_PER_USD;
  const daysEstimated = user.adsToday > 0
    ? Math.ceil((user.targetAmount - user.points) / (user.adsToday || 1))
    : Math.ceil((user.targetAmount - user.points) / 60);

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
      <View style={[styles.avatarCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={[styles.avatarCircle, { backgroundColor: colors.primary }]}>
          <Text style={styles.avatarInitial}>{user.name[0]?.toUpperCase()}</Text>
        </View>
        <Text style={[styles.userName, { color: colors.foreground }]}>{user.name}</Text>
        <Text style={[styles.userPhone, { color: colors.mutedForeground }]}>+91 {user.phone}</Text>
        <View style={[styles.memberBadge, { backgroundColor: colors.secondary }]}>
          <Feather name="shield" size={12} color={colors.primary} />
          <Text style={[styles.memberText, { color: colors.primary }]}>Verified Member</Text>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>Goal Progress</Text>
        <View style={styles.goalRow}>
          <View>
            <Text style={[styles.goalCurrent, { color: colors.primary }]}>${earningsUsd.toFixed(2)}</Text>
            <Text style={[styles.goalLabel, { color: colors.mutedForeground }]}>Current</Text>
          </View>
          <Feather name="arrow-right" size={18} color={colors.mutedForeground} />
          <View>
            <Text style={[styles.goalTarget, { color: colors.foreground }]}>${targetUsd.toFixed(0)}</Text>
            <Text style={[styles.goalLabel, { color: colors.mutedForeground }]}>Target</Text>
          </View>
          {user.points < user.targetAmount && (
            <>
              <Feather name="clock" size={16} color={colors.mutedForeground} />
              <View>
                <Text style={[styles.goalDays, { color: colors.foreground }]}>{Math.max(1, daysEstimated)}d</Text>
                <Text style={[styles.goalLabel, { color: colors.mutedForeground }]}>Est.</Text>
              </View>
            </>
          )}
        </View>
        <View style={styles.targetInputRow}>
          <TextInput
            style={[styles.targetInput, { backgroundColor: colors.input, borderColor: colors.border, color: colors.foreground }]}
            value={targetInput}
            onChangeText={setTargetInput}
            keyboardType="number-pad"
            placeholder="Target $"
            placeholderTextColor={colors.mutedForeground}
          />
          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: colors.primary }]}
            onPress={saveTarget}
          >
            <Text style={styles.saveBtnText}>Set Goal</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>Account Details</Text>

        <View style={styles.detailRow}>
          <Feather name="user" size={16} color={colors.mutedForeground} />
          {editName ? (
            <View style={styles.editRow}>
              <TextInput
                style={[styles.editInput, { borderColor: colors.primary, color: colors.foreground }]}
                value={name}
                onChangeText={setName}
                autoFocus
              />
              <TouchableOpacity onPress={saveName}><Feather name="check" size={18} color={colors.primary} /></TouchableOpacity>
              <TouchableOpacity onPress={() => setEditName(false)}><Feather name="x" size={18} color={colors.destructive} /></TouchableOpacity>
            </View>
          ) : (
            <View style={styles.detailContent}>
              <View>
                <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>Full Name</Text>
                <Text style={[styles.detailValue, { color: colors.foreground }]}>{user.name}</Text>
              </View>
              <TouchableOpacity onPress={() => setEditName(true)}>
                <Feather name="edit-2" size={16} color={colors.primary} />
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={[styles.separator, { backgroundColor: colors.border }]} />

        <View style={styles.detailRow}>
          <Feather name="credit-card" size={16} color={colors.mutedForeground} />
          {editUpi ? (
            <View style={styles.editRow}>
              <TextInput
                style={[styles.editInput, { borderColor: colors.primary, color: colors.foreground }]}
                value={upiId}
                onChangeText={setUpiId}
                autoFocus
                autoCapitalize="none"
              />
              <TouchableOpacity onPress={saveUpi}><Feather name="check" size={18} color={colors.primary} /></TouchableOpacity>
              <TouchableOpacity onPress={() => setEditUpi(false)}><Feather name="x" size={18} color={colors.destructive} /></TouchableOpacity>
            </View>
          ) : (
            <View style={styles.detailContent}>
              <View>
                <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>UPI ID</Text>
                <Text style={[styles.detailValue, { color: colors.foreground }]}>{user.upiId}</Text>
              </View>
              <TouchableOpacity onPress={() => setEditUpi(true)}>
                <Feather name="edit-2" size={16} color={colors.primary} />
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={[styles.separator, { backgroundColor: colors.border }]} />

        <View style={styles.detailRow}>
          <Feather name="phone" size={16} color={colors.mutedForeground} />
          <View style={styles.detailContent}>
            <View>
              <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>Mobile Number</Text>
              <Text style={[styles.detailValue, { color: colors.foreground }]}>+91 {user.phone}</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>Stats</Text>
        {[
          { label: "Total Points Earned", value: user.points.toLocaleString(), icon: "star" as const },
          { label: "Total Ads Completed", value: user.adsTotal.toLocaleString(), icon: "play-circle" as const },
          { label: "Member Since", value: new Date(user.createdAt).toLocaleDateString("en-IN"), icon: "calendar" as const },
        ].map(({ label, value, icon }) => (
          <View key={label} style={styles.statRow}>
            <Feather name={icon} size={16} color={colors.primary} />
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{label}</Text>
            <Text style={[styles.statValue, { color: colors.foreground }]}>{value}</Text>
          </View>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.logoutBtn, { backgroundColor: "#FEE2E2" }]}
        onPress={handleLogout}
        activeOpacity={0.85}
      >
        <Feather name="log-out" size={18} color={colors.destructive} />
        <Text style={[styles.logoutText, { color: colors.destructive }]}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 12 },
  avatarCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    gap: 8,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  avatarInitial: { color: "#fff", fontSize: 32, fontFamily: "Inter_700Bold" },
  userName: { fontSize: 22, fontFamily: "Inter_700Bold" },
  userPhone: { fontSize: 14, fontFamily: "Inter_400Regular" },
  memberBadge: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, marginTop: 4 },
  memberText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 12 },
  cardTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  goalRow: { flexDirection: "row", alignItems: "center", gap: 12, flexWrap: "wrap" },
  goalCurrent: { fontSize: 20, fontFamily: "Inter_700Bold" },
  goalTarget: { fontSize: 20, fontFamily: "Inter_700Bold" },
  goalDays: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  goalLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  targetInputRow: { flexDirection: "row", gap: 10, alignItems: "center" },
  targetInput: { flex: 1, borderRadius: 10, borderWidth: 1, height: 44, paddingHorizontal: 12, fontSize: 16, fontFamily: "Inter_500Medium" },
  saveBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 },
  saveBtnText: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },
  detailRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  detailContent: { flex: 1, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  detailLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
  detailValue: { fontSize: 15, fontFamily: "Inter_500Medium", marginTop: 2 },
  separator: { height: 1, marginVertical: 4 },
  editRow: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8 },
  editInput: { flex: 1, borderBottomWidth: 1.5, paddingVertical: 4, fontSize: 15, fontFamily: "Inter_400Regular" },
  statRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  statLabel: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  statValue: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  logoutBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, height: 52, borderRadius: 14, marginBottom: 8 },
  logoutText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
