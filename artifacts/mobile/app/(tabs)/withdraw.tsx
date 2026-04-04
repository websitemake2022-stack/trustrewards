import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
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
import { useWithdrawals, WithdrawalStatus } from "@/context/WithdrawalContext";
import { ProgressBar } from "@/components/ProgressBar";

const POINTS_PER_USD = 333.33;
const MIN_POINTS = Math.ceil(5 * POINTS_PER_USD);

const STATUS_COLORS: Record<WithdrawalStatus, string> = {
  pending: "#F59E0B",
  approved: "#3B82F6",
  paid: "#10B981",
  rejected: "#EF4444",
};

const STATUS_ICONS: Record<WithdrawalStatus, keyof typeof import("@expo/vector-icons").Feather.glyphMap> = {
  pending: "clock",
  approved: "check",
  paid: "check-circle",
  rejected: "x-circle",
};

export default function WithdrawScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, updateUser } = useAuth();
  const { userWithdrawals, requestWithdrawal } = useWithdrawals();
  const [loading, setLoading] = useState(false);
  const [pointsInput, setPointsInput] = useState("");

  if (!user) return null;

  const earningsUsd = user.points / POINTS_PER_USD;
  const progress = Math.min(1, user.points / MIN_POINTS);
  const canWithdraw = user.points >= MIN_POINTS;
  const inputPoints = parseInt(pointsInput) || 0;
  const inputUsd = inputPoints / POINTS_PER_USD;
  const isValidAmount = inputPoints >= MIN_POINTS && inputPoints <= user.points;

  async function handleWithdraw() {
    if (!isValidAmount) {
      Alert.alert("Invalid amount", `Minimum withdrawal is $5.00 (${MIN_POINTS} points).`);
      return;
    }
    Alert.alert(
      "Confirm Withdrawal",
      `Withdraw ${inputPoints} points ($${inputUsd.toFixed(2)}) to ${user!.upiId}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setLoading(true);
            const success = await requestWithdrawal(inputPoints);
            if (success) {
              await updateUser({ points: user!.points - inputPoints });
              setPointsInput("");
              Alert.alert("Success!", "Your withdrawal request has been submitted. We will process it within 24-48 hours.");
            }
            setLoading(false);
          },
        },
      ]
    );
  }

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
      <View style={[styles.balanceCard, { backgroundColor: colors.primary }]}>
        <Text style={styles.balanceLabel}>Available Balance</Text>
        <Text style={styles.balanceAmount}>${earningsUsd.toFixed(2)}</Text>
        <Text style={styles.balancePoints}>{user.points.toLocaleString()} points</Text>
        <View style={styles.progressWrap}>
          <ProgressBar progress={progress} color="rgba(255,255,255,0.8)" height={6} />
        </View>
        {!canWithdraw && (
          <Text style={styles.minHint}>
            Need {MIN_POINTS - user.points} more points to unlock withdrawal
          </Text>
        )}
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>Request Withdrawal</Text>
        <View style={[styles.infoRow, { backgroundColor: colors.secondary }]}>
          <Feather name="info" size={14} color={colors.primary} />
          <Text style={[styles.infoText, { color: colors.primary }]}>
            Minimum withdrawal: $5.00 • UPI: {user.upiId}
          </Text>
        </View>
        <TextInput
          style={[
            styles.amountInput,
            {
              backgroundColor: colors.input,
              borderColor: isValidAmount ? colors.primary : colors.border,
              color: colors.foreground,
            },
          ]}
          placeholder={`Enter points (min ${MIN_POINTS})`}
          placeholderTextColor={colors.mutedForeground}
          value={pointsInput}
          onChangeText={setPointsInput}
          keyboardType="number-pad"
          editable={canWithdraw}
        />
        {pointsInput !== "" && (
          <Text style={[styles.conversionText, { color: colors.mutedForeground }]}>
            ≈ ${inputUsd.toFixed(2)} USD
          </Text>
        )}
        <TouchableOpacity
          style={[
            styles.withdrawBtn,
            { backgroundColor: canWithdraw && isValidAmount ? colors.primary : colors.muted },
          ]}
          onPress={handleWithdraw}
          disabled={!canWithdraw || !isValidAmount || loading}
          activeOpacity={0.85}
        >
          <Feather
            name="send"
            size={18}
            color={canWithdraw && isValidAmount ? "#fff" : colors.mutedForeground}
          />
          <Text style={[styles.withdrawBtnText, { color: canWithdraw && isValidAmount ? "#fff" : colors.mutedForeground }]}>
            {loading ? "Processing..." : "Request Withdrawal"}
          </Text>
        </TouchableOpacity>
      </View>

      {userWithdrawals.length > 0 && (
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Withdrawal History</Text>
          {[...userWithdrawals].reverse().map((w) => (
            <View key={w.id} style={[styles.historyItem, { borderColor: colors.border }]}>
              <View style={[styles.historyIcon, { backgroundColor: STATUS_COLORS[w.status] + "18" }]}>
                <Feather name={STATUS_ICONS[w.status]} size={16} color={STATUS_COLORS[w.status]} />
              </View>
              <View style={styles.historyInfo}>
                <Text style={[styles.historyAmount, { color: colors.foreground }]}>
                  ${w.amountUsd.toFixed(2)}
                </Text>
                <Text style={[styles.historyDate, { color: colors.mutedForeground }]}>
                  {new Date(w.requestedAt).toLocaleDateString("en-IN")} • {w.points} pts
                </Text>
              </View>
              <View style={[styles.statusPill, { backgroundColor: STATUS_COLORS[w.status] + "18" }]}>
                <Text style={[styles.statusText, { color: STATUS_COLORS[w.status] }]}>
                  {w.status.charAt(0).toUpperCase() + w.status.slice(1)}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 12 },
  balanceCard: {
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    gap: 6,
  },
  balanceLabel: { color: "rgba(255,255,255,0.7)", fontSize: 13, fontFamily: "Inter_500Medium" },
  balanceAmount: { color: "#fff", fontSize: 40, fontFamily: "Inter_700Bold" },
  balancePoints: { color: "rgba(255,255,255,0.8)", fontSize: 14, fontFamily: "Inter_500Medium" },
  progressWrap: { width: "100%", marginTop: 8 },
  minHint: { color: "rgba(255,255,255,0.7)", fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center" },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 12 },
  cardTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 8, padding: 12, borderRadius: 10 },
  infoText: { flex: 1, fontSize: 13, fontFamily: "Inter_500Medium", lineHeight: 20 },
  amountInput: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    fontSize: 18,
    fontFamily: "Inter_500Medium",
  },
  conversionText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "right" },
  withdrawBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 52,
    borderRadius: 12,
  },
  withdrawBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  historyIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  historyInfo: { flex: 1 },
  historyAmount: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  historyDate: { fontSize: 12, fontFamily: "Inter_400Regular" },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
});
