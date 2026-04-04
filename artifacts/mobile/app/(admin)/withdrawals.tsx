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
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useWithdrawals, WithdrawalStatus } from "@/context/WithdrawalContext";

type FilterType = "all" | "pending" | "approved" | "paid" | "rejected";

const STATUS_COLORS: Record<WithdrawalStatus, string> = {
  pending: "#F59E0B",
  approved: "#3B82F6",
  paid: "#10B981",
  rejected: "#EF4444",
};

export default function AdminWithdrawals() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { allWithdrawals, updateWithdrawalStatus } = useWithdrawals();
  const [filter, setFilter] = useState<FilterType>("pending");

  const filtered = allWithdrawals.filter((w) =>
    filter === "all" ? true : w.status === filter
  );

  async function handleAction(id: string, status: WithdrawalStatus) {
    Alert.alert(
      `${status.charAt(0).toUpperCase() + status.slice(1)} Withdrawal`,
      `Are you sure you want to mark this as ${status}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: async () => {
            await updateWithdrawalStatus(id, status);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  }

  const filters: FilterType[] = ["pending", "approved", "paid", "rejected", "all"];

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
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Withdrawals</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.filterWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {filters.map((f) => (
            <TouchableOpacity
              key={f}
              style={[
                styles.filterBtn,
                {
                  backgroundColor: filter === f ? colors.primary : colors.secondary,
                },
              ]}
              onPress={() => setFilter(f)}
            >
              <Text
                style={[
                  styles.filterText,
                  { color: filter === f ? "#fff" : colors.mutedForeground },
                ]}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Feather name="inbox" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No {filter} withdrawals
            </Text>
          </View>
        ) : (
          filtered.map((w) => (
            <View key={w.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.cardTop}>
                <View>
                  <Text style={[styles.cardName, { color: colors.foreground }]}>{w.userName}</Text>
                  <Text style={[styles.cardUpi, { color: colors.mutedForeground }]}>{w.upiId}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[w.status] + "18" }]}>
                  <Text style={[styles.statusText, { color: STATUS_COLORS[w.status] }]}>
                    {w.status.charAt(0).toUpperCase() + w.status.slice(1)}
                  </Text>
                </View>
              </View>
              <View style={styles.cardMeta}>
                <Text style={[styles.cardAmount, { color: colors.primary }]}>${w.amountUsd.toFixed(2)}</Text>
                <Text style={[styles.cardPoints, { color: colors.mutedForeground }]}>{w.points} points</Text>
                <Text style={[styles.cardDate, { color: colors.mutedForeground }]}>
                  {new Date(w.requestedAt).toLocaleDateString("en-IN")}
                </Text>
              </View>
              {w.status === "pending" && (
                <View style={styles.actions}>
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: "#10B981" }]}
                    onPress={() => handleAction(w.id, "approved")}
                  >
                    <Feather name="check" size={14} color="#fff" />
                    <Text style={styles.actionText}>Approve</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: "#EF4444" }]}
                    onPress={() => handleAction(w.id, "rejected")}
                  >
                    <Feather name="x" size={14} color="#fff" />
                    <Text style={styles.actionText}>Reject</Text>
                  </TouchableOpacity>
                </View>
              )}
              {w.status === "approved" && (
                <TouchableOpacity
                  style={[styles.paidBtn, { backgroundColor: "#10B981" }]}
                  onPress={() => handleAction(w.id, "paid")}
                >
                  <Feather name="send" size={14} color="#fff" />
                  <Text style={styles.actionText}>Mark as Paid</Text>
                </TouchableOpacity>
              )}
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
  },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, textAlign: "center", fontSize: 18, fontFamily: "Inter_600SemiBold" },
  filterWrap: { paddingVertical: 12 },
  filterScroll: { paddingHorizontal: 16, gap: 8 },
  filterBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  filterText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  list: { padding: 16, gap: 10 },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 16, fontFamily: "Inter_500Medium" },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 10 },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  cardName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  cardUpi: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  cardMeta: { flexDirection: "row", alignItems: "center", gap: 12 },
  cardAmount: { fontSize: 20, fontFamily: "Inter_700Bold" },
  cardPoints: { fontSize: 12, fontFamily: "Inter_400Regular" },
  cardDate: { flex: 1, textAlign: "right", fontSize: 12, fontFamily: "Inter_400Regular" },
  actions: { flexDirection: "row", gap: 10 },
  actionBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 10, borderRadius: 10 },
  actionText: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },
  paidBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 10, borderRadius: 10 },
});
