import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/context/AuthContext";
import * as Haptics from "expo-haptics";

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login } = useAuth();
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleContinue() {
    const cleaned = phone.replace(/\D/g, "");
    if (cleaned.length < 10) {
      Alert.alert("Invalid number", "Please enter a valid 10-digit phone number.");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    try {
      const result = await login(cleaned);
      if (result === "admin") {
        router.replace("/(admin)/dashboard");
      } else if (result === "new_user") {
        router.push({ pathname: "/otp", params: { phone: cleaned, isNew: "1" } });
      } else {
        router.push({ pathname: "/otp", params: { phone: cleaned, isNew: "0" } });
      }
    } catch {
      Alert.alert("Error", "Something went wrong. Please try again.");
    }
    setLoading(false);
  }

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={[styles.container, { paddingTop: insets.top + 40 }]}>
        <View style={styles.topSection}>
          <View style={[styles.logoWrap, { backgroundColor: colors.primary }]}>
            <Feather name="shield" size={36} color="#fff" />
          </View>
          <Text style={[styles.appName, { color: colors.primary }]}>TrustRewards</Text>
          <Text style={[styles.tagline, { color: colors.mutedForeground }]}>
            Complete daily reward tasks and redeem points
          </Text>
        </View>

        <View style={styles.formSection}>
          <Text style={[styles.label, { color: colors.foreground }]}>Mobile Number</Text>
          <View style={[styles.inputWrap, { backgroundColor: colors.input, borderColor: colors.border }]}>
            <Text style={[styles.countryCode, { color: colors.mutedForeground }]}>+91</Text>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <TextInput
              style={[styles.input, { color: colors.foreground }]}
              placeholder="Enter your mobile number"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="number-pad"
              maxLength={10}
              value={phone}
              onChangeText={setPhone}
              returnKeyType="done"
              onSubmitEditing={handleContinue}
            />
          </View>

          <TouchableOpacity
            style={[
              styles.continueBtn,
              { backgroundColor: phone.replace(/\D/g, "").length >= 10 ? colors.primary : colors.muted },
            ]}
            onPress={handleContinue}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <Text style={[styles.btnText, { color: phone.replace(/\D/g, "").length >= 10 ? "#fff" : colors.mutedForeground }]}>
                Please wait...
              </Text>
            ) : (
              <View style={styles.btnRow}>
                <Text style={[styles.btnText, { color: phone.replace(/\D/g, "").length >= 10 ? "#fff" : colors.mutedForeground }]}>
                  Continue
                </Text>
                <Feather name="arrow-right" size={18} color={phone.replace(/\D/g, "").length >= 10 ? "#fff" : colors.mutedForeground} />
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.trustRow}>
          {[
            { icon: "lock" as const, text: "Secure Login" },
            { icon: "zap" as const, text: "Instant Points" },
            { icon: "dollar-sign" as const, text: "UPI Payout" },
          ].map(({ icon, text }) => (
            <View key={text} style={styles.trustItem}>
              <Feather name={icon} size={14} color={colors.primary} />
              <Text style={[styles.trustText, { color: colors.mutedForeground }]}>{text}</Text>
            </View>
          ))}
        </View>

        <Text style={[styles.disclaimer, { color: colors.mutedForeground, paddingBottom: insets.bottom + 20 }]}>
          By continuing you agree to our Terms of Service and Privacy Policy
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: { flex: 1, paddingHorizontal: 28 },
  topSection: { alignItems: "center", marginBottom: 48 },
  logoWrap: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  appName: { fontSize: 30, fontFamily: "Inter_700Bold", marginBottom: 8 },
  tagline: { fontSize: 15, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22 },
  formSection: { gap: 12, marginBottom: 32 },
  label: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1.5,
    height: 56,
    paddingHorizontal: 16,
  },
  countryCode: { fontSize: 16, fontFamily: "Inter_500Medium" },
  divider: { width: 1, height: 24, marginHorizontal: 12 },
  input: { flex: 1, fontSize: 18, fontFamily: "Inter_500Medium" },
  continueBtn: {
    height: 56,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  btnRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  btnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  trustRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 24,
    marginBottom: 24,
  },
  trustItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  trustText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  disclaimer: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 18 },
});
