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
    user ? String(Math.round(user.targetAmount / POINTS_PER_USD)) : "20"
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
    if (isNaN(val) || val < 5 || val > 500) {
      Alert.alert("Invalid target", "Please set a goal between $5 and $500.");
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
  const progress = Math.min(1, earningsUsd / targetUsd);
  const progressPct = Math.round(progress * 100);

  const accountFields = [
    {
      key: "name",
      icon: "user" as const,
      label: "Full Name",
      value: user.name,
      editable: true,
      editing: editName,
      inputValue: name,
      onEdit: () => setEditName(true),
      onCancel: () => { setEditName(false); setName(user.name); },
      onSave: saveName,
      onChange: setName,
      autoCapitalize: "words" as const,
      keyboard: "default" as const,
    },
    {
      key: "upi",
      icon: "credit-card" as const,
      label: "UPI ID",
      value: user.upiId,
      editable: true,
      editing: editUpi,
      inputValue: upiId,
      onEdit: () => setEditUpi(true),
      onCancel: () => { setEditUpi(false); setUpiId(user.upiId); },
      onSave: saveUpi,
      onChange: setUpiId,
      autoCapitalize: "none" as const,
      keyboard: "email-address" as const,
    },
    {
      key: "email",
      icon: "mail" as const,
      label: "Gmail Address",
      value: user.email,
      editable: false,
      editing: false,
      inputValue: "",
      onEdit: () => {},
      onCancel: () => {},
      onSave: async () => {},
      onChange: () => {},
      autoCapitalize: "none" as const,
      keyboard: "default" as const,
    },
  ];

  const statItems = [
    { icon: "star" as const, label: "Total Points", value: user.points.toLocaleString(), color: "#F59E0B" },
    { icon: "play-circle" as const, label: "Ads Completed", value: user.adsTotal.toLocaleString(), color: colors.primary },
    { icon: "dollar-sign" as const, label: "Total Earnings", value: `$${earningsUsd.toFixed(2)}`, color: "#10B981" },
    { icon: "calendar" as const, label: "Member Since", value: new Date(user.createdAt).toLocaleDateString("en-IN"), color: "#8B5CF6" },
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
      {/* Avatar Hero Card */}
      <View style={[styles.heroCard, { backgroundColor: colors.primary }]}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarInitial}>{user.name[0]?.toUpperCase()}</Text>
        </View>
        <View style={styles.heroInfo}>
          <Text style={styles.heroName}>{user.name}</Text>
          <Text style={styles.heroEmail}>{user.email}</Text>
        </View>
        <View style={styles.heroBadge}>
          <Feather name="shield" size={12} color="#fff" />
          <Text style={styles.heroBadgeText}>Verified Member</Text>
        </View>
        <View style={styles.heroStats}>
          <View style={styles.heroStatItem}>
            <Text style={styles.heroStatValue}>{user.points.toLocaleString()}</Text>
            <Text style={styles.heroStatLabel}>Points</Text>
          </View>
          <View style={[styles.heroStatDivider]} />
          <View style={styles.heroStatItem}>
            <Text style={styles.heroStatValue}>${earningsUsd.toFixed(2)}</Text>
            <Text style={styles.heroStatLabel}>Earnings</Text>
          </View>
          <View style={[styles.heroStatDivider]} />
          <View style={styles.heroStatItem}>
            <Text style={styles.heroStatValue}>{user.adsTotal}</Text>
            <Text style={styles.heroStatLabel}>Ads Done</Text>
          </View>
        </View>
      </View>

      {/* Goal Progress */}
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.cardHeader}>
          <View style={[styles.cardIconWrap, { backgroundColor: "#10B98118" }]}>
            <Feather name="target" size={16} color="#10B981" />
          </View>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Earnings Goal</Text>
          <Text style={[styles.progressPct, { color: "#10B981" }]}>{progressPct}%</Text>
        </View>

        <View style={styles.goalAmountRow}>
          <View style={styles.goalAmountItem}>
            <Text style={[styles.goalAmountValue, { color: "#10B981" }]}>${earningsUsd.toFixed(2)}</Text>
            <Text style={[styles.goalAmountLabel, { color: colors.mutedForeground }]}>Earned</Text>
          </View>
          <View style={[styles.goalDividerLine, { backgroundColor: colors.border }]} />
          <View style={styles.goalAmountItem}>
            <Text style={[styles.goalAmountValue, { color: colors.foreground }]}>${targetUsd.toFixed(0)}</Text>
            <Text style={[styles.goalAmountLabel, { color: colors.mutedForeground }]}>Target</Text>
          </View>
          <View style={[styles.goalDividerLine, { backgroundColor: colors.border }]} />
          <View style={styles.goalAmountItem}>
            <Text style={[styles.goalAmountValue, { color: colors.mutedForeground }]}>
              ${Math.max(0, targetUsd - earningsUsd).toFixed(2)}
            </Text>
            <Text style={[styles.goalAmountLabel, { color: colors.mutedForeground }]}>Remaining</Text>
          </View>
        </View>

        <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
          <View style={[styles.progressFill, { width: `${progressPct}%`, backgroundColor: "#10B981" }]} />
        </View>

        <View style={[styles.goalInputRow]}>
          <View style={[styles.goalInputWrap, { backgroundColor: colors.input, borderColor: colors.border }]}>
            <Text style={[styles.goalInputPrefix, { color: colors.mutedForeground }]}>$</Text>
            <TextInput
              style={[styles.goalInput, { color: colors.foreground }]}
              value={targetInput}
              onChangeText={setTargetInput}
              keyboardType="number-pad"
              placeholder="Set goal"
              placeholderTextColor={colors.mutedForeground}
            />
          </View>
          <TouchableOpacity
            style={[styles.goalSetBtn, { backgroundColor: colors.primary }]}
            onPress={saveTarget}
            activeOpacity={0.85}
          >
            <Text style={styles.goalSetBtnText}>Set Goal</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Account Details */}
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.cardHeader}>
          <View style={[styles.cardIconWrap, { backgroundColor: colors.secondary }]}>
            <Feather name="user" size={16} color={colors.primary} />
          </View>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Account Details</Text>
        </View>

        {accountFields.map((field, idx) => (
          <View key={field.key}>
            {idx > 0 && <View style={[styles.separator, { backgroundColor: colors.border }]} />}
            <View style={styles.fieldRow}>
              <View style={[styles.fieldIcon, { backgroundColor: colors.secondary }]}>
                <Feather name={field.icon} size={15} color={colors.primary} />
              </View>
              {field.editing ? (
                <View style={styles.fieldEditArea}>
                  <TextInput
                    style={[styles.fieldEditInput, { color: colors.foreground, borderColor: colors.primary, backgroundColor: colors.input }]}
                    value={field.inputValue}
                    onChangeText={field.onChange}
                    autoFocus
                    autoCapitalize={field.autoCapitalize}
                    keyboardType={field.keyboard}
                  />
                  <TouchableOpacity style={[styles.fieldActionBtn, { backgroundColor: colors.primary }]} onPress={field.onSave}>
                    <Feather name="check" size={15} color="#fff" />
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.fieldActionBtn, { backgroundColor: "#FEE2E2" }]} onPress={field.onCancel}>
                    <Feather name="x" size={15} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.fieldContent}>
                  <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{field.label}</Text>
                  <Text style={[styles.fieldValue, { color: colors.foreground }]} numberOfLines={1}>{field.value}</Text>
                </View>
              )}
              {field.editable && !field.editing && (
                <TouchableOpacity
                  style={[styles.editIconBtn, { backgroundColor: colors.secondary }]}
                  onPress={field.onEdit}
                >
                  <Feather name="edit-2" size={14} color={colors.primary} />
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}
      </View>

      {/* Stats Grid */}
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.cardHeader}>
          <View style={[styles.cardIconWrap, { backgroundColor: "#F59E0B18" }]}>
            <Feather name="bar-chart-2" size={16} color="#F59E0B" />
          </View>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Stats</Text>
        </View>
        <View style={styles.statsGrid}>
          {statItems.map((s) => (
            <View key={s.label} style={[styles.statCell, { backgroundColor: s.color + "12", borderColor: s.color + "30" }]}>
              <View style={[styles.statIconWrap, { backgroundColor: s.color + "20" }]}>
                <Feather name={s.icon} size={16} color={s.color} />
              </View>
              <Text style={[styles.statValue, { color: colors.foreground }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Logout */}
      <TouchableOpacity
        style={[styles.logoutBtn, { backgroundColor: "#FEE2E2" }]}
        onPress={handleLogout}
        activeOpacity={0.85}
      >
        <Feather name="log-out" size={18} color="#EF4444" />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 12 },

  heroCard: {
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    gap: 8,
  },
  avatarCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  avatarInitial: { color: "#fff", fontSize: 34, fontFamily: "Inter_700Bold" },
  heroInfo: { alignItems: "center", gap: 2 },
  heroName: { color: "#fff", fontSize: 22, fontFamily: "Inter_700Bold" },
  heroEmail: { color: "rgba(255,255,255,0.75)", fontSize: 13, fontFamily: "Inter_400Regular" },
  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  heroBadgeText: { color: "#fff", fontSize: 12, fontFamily: "Inter_600SemiBold" },
  heroStats: {
    flexDirection: "row",
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 14,
    padding: 14,
    marginTop: 6,
  },
  heroStatItem: { flex: 1, alignItems: "center", gap: 2 },
  heroStatValue: { color: "#fff", fontSize: 18, fontFamily: "Inter_700Bold" },
  heroStatLabel: { color: "rgba(255,255,255,0.7)", fontSize: 11, fontFamily: "Inter_400Regular" },
  heroStatDivider: { width: 1, backgroundColor: "rgba(255,255,255,0.25)", marginHorizontal: 4 },

  card: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 14 },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  cardIconWrap: { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  cardTitle: { flex: 1, fontSize: 15, fontFamily: "Inter_600SemiBold" },
  progressPct: { fontSize: 14, fontFamily: "Inter_700Bold" },

  goalAmountRow: { flexDirection: "row", alignItems: "center" },
  goalAmountItem: { flex: 1, alignItems: "center", gap: 3 },
  goalAmountValue: { fontSize: 20, fontFamily: "Inter_700Bold" },
  goalAmountLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  goalDividerLine: { width: 1, height: 36, marginHorizontal: 4 },

  progressTrack: { height: 8, borderRadius: 4, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 4 },

  goalInputRow: { flexDirection: "row", gap: 10, alignItems: "center" },
  goalInputWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    height: 46,
    paddingHorizontal: 12,
    gap: 4,
  },
  goalInputPrefix: { fontSize: 16, fontFamily: "Inter_500Medium" },
  goalInput: { flex: 1, fontSize: 16, fontFamily: "Inter_500Medium" },
  goalSetBtn: { height: 46, paddingHorizontal: 20, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  goalSetBtnText: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },

  separator: { height: 1, marginVertical: 2 },
  fieldRow: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 52 },
  fieldIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  fieldContent: { flex: 1, gap: 2 },
  fieldLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  fieldValue: { fontSize: 15, fontFamily: "Inter_500Medium" },
  fieldEditArea: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8 },
  fieldEditInput: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    borderWidth: 1.5,
    paddingHorizontal: 10,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  fieldActionBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  editIconBtn: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },

  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  statCell: {
    width: "47%",
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 6,
    alignItems: "flex-start",
  },
  statIconWrap: { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  statValue: { fontSize: 18, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },

  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 52,
    borderRadius: 14,
    marginBottom: 8,
  },
  logoutText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#EF4444" },
});
