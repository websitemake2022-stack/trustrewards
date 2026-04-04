import { Feather } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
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

export default function ReferralScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);

  if (!user) return null;

  async function handleCopy() {
    await Clipboard.setStringAsync(user!.referralCode);
    setCopied(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setTimeout(() => setCopied(false), 2000);
  }

  const steps = [
    { icon: "share-2" as const, title: "Share Your Code", desc: "Send your unique referral code to friends" },
    { icon: "user-plus" as const, title: "Friend Signs Up", desc: "They register using your referral code" },
    { icon: "play" as const, title: "Friend Watches 10 Ads", desc: "Referral activates after 10 completed tasks" },
    { icon: "gift" as const, title: "Both Get Rewarded", desc: "You get 20 points, your friend gets 10 points" },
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
      <View style={[styles.heroCard, { backgroundColor: colors.primary }]}>
        <View style={styles.heroIcon}>
          <Feather name="gift" size={32} color="#fff" />
        </View>
        <Text style={styles.heroTitle}>Refer & Earn</Text>
        <Text style={styles.heroSubtitle}>
          Invite friends and earn bonus reward points together
        </Text>
        <View style={styles.rewardRow}>
          <View style={styles.rewardItem}>
            <Text style={styles.rewardAmount}>+20</Text>
            <Text style={styles.rewardLabel}>Points for you</Text>
          </View>
          <View style={[styles.rewardDivider, { backgroundColor: "rgba(255,255,255,0.3)" }]} />
          <View style={styles.rewardItem}>
            <Text style={styles.rewardAmount}>+10</Text>
            <Text style={styles.rewardLabel}>Points for friend</Text>
          </View>
        </View>
      </View>

      <View style={[styles.codeCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.codeLabel, { color: colors.mutedForeground }]}>Your Referral Code</Text>
        <View style={[styles.codeWrap, { backgroundColor: colors.secondary }]}>
          <Text style={[styles.codeText, { color: colors.primary }]}>{user.referralCode}</Text>
          <TouchableOpacity
            onPress={handleCopy}
            style={[styles.copyBtn, { backgroundColor: copied ? "#10B981" : colors.primary }]}
            activeOpacity={0.85}
          >
            <Feather name={copied ? "check" : "copy"} size={16} color="#fff" />
            <Text style={styles.copyBtnText}>{copied ? "Copied!" : "Copy"}</Text>
          </TouchableOpacity>
        </View>
        <Text style={[styles.codeHint, { color: colors.mutedForeground }]}>
          Share this code with your friends to earn reward points
        </Text>
      </View>

      <View style={[styles.stepsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.stepsTitle, { color: colors.foreground }]}>How It Works</Text>
        {steps.map(({ icon, title, desc }, i) => (
          <View key={i} style={styles.stepRow}>
            <View style={[styles.stepNum, { backgroundColor: colors.secondary }]}>
              <Text style={[styles.stepNumText, { color: colors.primary }]}>{i + 1}</Text>
            </View>
            <View style={[styles.stepIcon, { backgroundColor: colors.primary + "18" }]}>
              <Feather name={icon} size={18} color={colors.primary} />
            </View>
            <View style={styles.stepContent}>
              <Text style={[styles.stepTitle, { color: colors.foreground }]}>{title}</Text>
              <Text style={[styles.stepDesc, { color: colors.mutedForeground }]}>{desc}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={[styles.termsCard, { backgroundColor: colors.muted }]}>
        <Feather name="info" size={14} color={colors.mutedForeground} />
        <Text style={[styles.termsText, { color: colors.mutedForeground }]}>
          Referral bonus activates only after your friend completes 10 reward tasks. Each referral can only be claimed once.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 12 },
  heroCard: {
    borderRadius: 20,
    padding: 28,
    alignItems: "center",
    gap: 10,
  },
  heroIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  heroTitle: { color: "#fff", fontSize: 26, fontFamily: "Inter_700Bold" },
  heroSubtitle: { color: "rgba(255,255,255,0.8)", fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
  rewardRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 0,
    marginTop: 8,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 24,
    width: "100%",
  },
  rewardItem: { flex: 1, alignItems: "center" },
  rewardAmount: { color: "#fff", fontSize: 28, fontFamily: "Inter_700Bold" },
  rewardLabel: { color: "rgba(255,255,255,0.7)", fontSize: 12, fontFamily: "Inter_400Regular" },
  rewardDivider: { width: 1, height: 40, marginHorizontal: 16 },
  codeCard: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 10 },
  codeLabel: { fontSize: 13, fontFamily: "Inter_500Medium" },
  codeWrap: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 12,
    padding: 12,
  },
  codeText: { fontSize: 22, fontFamily: "Inter_700Bold", letterSpacing: 2 },
  copyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  copyBtnText: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },
  codeHint: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center" },
  stepsCard: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 14 },
  stepsTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  stepRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  stepNum: { width: 24, height: 24, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  stepNumText: { fontSize: 12, fontFamily: "Inter_700Bold" },
  stepIcon: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  stepContent: { flex: 1 },
  stepTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  stepDesc: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },
  termsCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 14,
    borderRadius: 12,
  },
  termsText: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },
});
