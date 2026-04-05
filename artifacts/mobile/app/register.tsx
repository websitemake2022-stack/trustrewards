import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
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

export default function RegisterScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { registerUser } = useAuth();
  const { email, password } = useLocalSearchParams<{ email: string; password: string }>();

  const [name, setName] = useState("");
  const [upiId, setUpiId] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (!name.trim()) {
      Alert.alert("Required", "Please enter your full name.");
      return;
    }
    if (!upiId.trim()) {
      Alert.alert("Required", "Please enter your UPI ID.");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    try {
      const result = await registerUser(
        email,
        password,
        name.trim(),
        upiId.trim(),
        referralCode.trim() || undefined
      );
      if (result === "ok") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        router.replace("/(tabs)");
      } else {
        Alert.alert(
          "Account already exists",
          "An account with this email already exists. Please sign in instead.",
          [{ text: "OK", onPress: () => router.replace("/login") }]
        );
      }
    } catch (e) {
      Alert.alert("Error", "Registration failed. Please try again.");
    }
    setLoading(false);
  }

  const fields = [
    {
      label: "Full Name",
      icon: "user" as const,
      value: name,
      setter: setName,
      placeholder: "Enter your full name",
      keyboard: "default" as const,
      autoCapitalize: "words" as const,
      secure: false,
    },
    {
      label: "UPI ID",
      icon: "credit-card" as const,
      value: upiId,
      setter: setUpiId,
      placeholder: "e.g. yourname@upi",
      keyboard: "email-address" as const,
      autoCapitalize: "none" as const,
      secure: false,
    },
    {
      label: "Referral Code (Optional)",
      icon: "gift" as const,
      value: referralCode,
      setter: setReferralCode,
      placeholder: "Enter referral code for 10 bonus points",
      keyboard: "default" as const,
      autoCapitalize: "characters" as const,
      secure: false,
    },
  ];

  const canSubmit = name.trim().length > 0 && upiId.trim().length > 0;

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.container,
        { paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 24, paddingBottom: insets.bottom + 40 },
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <Feather name="arrow-left" size={22} color={colors.foreground} />
      </TouchableOpacity>

      <View style={styles.header}>
        <View style={[styles.iconWrap, { backgroundColor: colors.secondary }]}>
          <Feather name="user-plus" size={28} color={colors.primary} />
        </View>
        <Text style={[styles.title, { color: colors.foreground }]}>Create Account</Text>
        <View style={[styles.emailBadge, { backgroundColor: colors.secondary }]}>
          <Feather name="mail" size={13} color={colors.primary} />
          <Text style={[styles.emailText, { color: colors.primary }]} numberOfLines={1}>
            {email}
          </Text>
        </View>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Fill in your details to start earning reward points
        </Text>
      </View>

      <View style={[styles.bonusCard, { backgroundColor: colors.secondary }]}>
        <Feather name="gift" size={16} color={colors.primary} />
        <Text style={[styles.bonusText, { color: colors.primary }]}>
          Have a referral code? Get 10 bonus points instantly on signup!
        </Text>
      </View>

      <View style={styles.form}>
        {fields.map(({ label, icon, value, setter, placeholder, keyboard, autoCapitalize }) => (
          <View key={label} style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: colors.foreground }]}>{label}</Text>
            <View
              style={[
                styles.fieldWrap,
                {
                  backgroundColor: colors.input,
                  borderColor: value.length > 0 ? colors.primary : colors.border,
                },
              ]}
            >
              <Feather
                name={icon}
                size={18}
                color={value.length > 0 ? colors.primary : colors.mutedForeground}
              />
              <TextInput
                style={[styles.fieldInput, { color: colors.foreground }]}
                placeholder={placeholder}
                placeholderTextColor={colors.mutedForeground}
                value={value}
                onChangeText={setter}
                keyboardType={keyboard}
                autoCorrect={false}
                autoCapitalize={autoCapitalize}
              />
            </View>
          </View>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.registerBtn, { backgroundColor: canSubmit ? colors.primary : colors.muted }]}
        onPress={handleRegister}
        disabled={loading || !canSubmit}
        activeOpacity={0.85}
      >
        <Text style={[styles.registerText, { color: canSubmit ? "#fff" : colors.mutedForeground }]}>
          {loading ? "Creating Account..." : "Create Account & Start Earning"}
        </Text>
      </TouchableOpacity>

      <Text style={[styles.disclaimer, { color: colors.mutedForeground }]}>
        Your UPI ID is used for reward withdrawals. Make sure it is correct.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: { paddingHorizontal: 24, gap: 16 },
  backBtn: { width: 40, height: 40, justifyContent: "center" },
  header: { alignItems: "center", gap: 8 },
  iconWrap: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  emailBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    maxWidth: "100%",
  },
  emailText: { fontSize: 13, fontFamily: "Inter_500Medium", flexShrink: 1 },
  subtitle: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22 },
  bonusCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderRadius: 12,
  },
  bonusText: { flex: 1, fontSize: 13, fontFamily: "Inter_500Medium", lineHeight: 20 },
  form: { gap: 14 },
  fieldGroup: { gap: 6 },
  fieldLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  fieldWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    height: 56,
    paddingHorizontal: 16,
  },
  fieldInput: { flex: 1, fontSize: 16, fontFamily: "Inter_400Regular" },
  registerBtn: {
    height: 56,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  registerText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  disclaimer: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 18 },
});
