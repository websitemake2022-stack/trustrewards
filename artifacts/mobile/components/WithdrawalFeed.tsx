import { Feather } from "@expo/vector-icons";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import { useWithdrawals } from "@/context/WithdrawalContext";

export function WithdrawalFeed() {
  const colors = useColors();
  const { recentPaid, totalPaidToday } = useWithdrawals();

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.header}>
        <View style={[styles.liveDot]} />
        <Text style={[styles.title, { color: colors.foreground }]}>Live Payouts</Text>
        <View style={[styles.countBadge, { backgroundColor: colors.secondary }]}>
          <Text style={[styles.countText, { color: colors.primary }]}>
            {Math.floor(totalPaidToday * 20 + 140)} today
          </Text>
        </View>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {recentPaid.map((w) => (
          <View key={w.id} style={[styles.card, { backgroundColor: colors.muted }]}>
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <Text style={styles.avatarText}>{w.userName[0]}</Text>
            </View>
            <Text style={[styles.name, { color: colors.foreground }]}>{w.userName}</Text>
            <Text style={[styles.amount, { color: colors.success || colors.primary }]}>${w.amountUsd}</Text>
            <View style={styles.checkRow}>
              <Feather name="check-circle" size={12} color="#10B981" />
              <Text style={[styles.paidLabel, { color: "#10B981" }]}>Paid</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginTop: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#10B981",
  },
  title: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  countBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  countText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  scroll: { gap: 10, paddingRight: 4 },
  card: {
    width: 90,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    gap: 4,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: "#fff", fontSize: 16, fontFamily: "Inter_700Bold" },
  name: { fontSize: 11, fontFamily: "Inter_500Medium", textAlign: "center" },
  amount: { fontSize: 14, fontFamily: "Inter_700Bold" },
  checkRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  paidLabel: { fontSize: 10, fontFamily: "Inter_500Medium" },
});
