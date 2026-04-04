import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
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

const ADMIN_EMAIL = "websitemake2022@gmail.com";

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { loginAdmin, loginUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<"signin" | "signup">("signin");

  const isAdmin = email.trim().toLowerCase() === ADMIN_EMAIL;
  const emailValid = isValidEmail(email);
  const canSubmit = emailValid && (isAdmin || password.length >= 6);

  async function handleSignIn() {
    if (!emailValid) {
      Alert.alert("Invalid email", "Please enter a valid email address.");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    try {
      if (isAdmin) {
        await loginAdmin(email);
        router.replace("/(admin)/dashboard");
        return;
      }
      if (password.length < 6) {
        Alert.alert("Password required", "Please enter your password.");
        setLoading(false);
        return;
      }
      const result = await loginUser(email, password);
      if (result === "ok") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        router.replace("/(tabs)");
      } else if (result === "not_found") {
        Alert.alert(
          "Account not found",
          "No account exists with this email. Would you like to sign up?",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Sign Up", onPress: () => setTab("signup") },
          ]
        );
      } else {
        Alert.alert("Wrong password", "The password you entered is incorrect. Please try again.");
      }
    } catch {
      Alert.alert("Error", "Something went wrong. Please try again.");
    }
    setLoading(false);
  }

  async function handleSignUp() {
    if (!emailValid) {
      Alert.alert("Invalid email", "Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      Alert.alert("Weak password", "Password must be at least 6 characters.");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push({
      pathname: "/register",
      params: { email: email.trim().toLowerCase(), password },
    });
  }

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View
        style={[
          styles.container,
          { paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 40 },
        ]}
      >
        <View style={styles.topSection}>
          <View style={[styles.logoWrap, { backgroundColor: colors.primary }]}>
            <Feather name="shield" size={36} color="#fff" />
          </View>
          <Text style={[styles.appName, { color: colors.primary }]}>TrustRewards</Text>
          <Text style={[styles.tagline, { color: colors.mutedForeground }]}>
            Complete daily reward tasks and redeem points
          </Text>
        </View>

        <View style={[styles.tabRow, { backgroundColor: colors.muted }]}>
          {(["signin", "signup"] as const).map((t) => (
            <TouchableOpacity
              key={t}
              style={[
                styles.tabBtn,
                tab === t && { backgroundColor: colors.card },
                tab === t && styles.tabBtnActive,
              ]}
              onPress={() => setTab(t)}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: tab === t ? colors.primary : colors.mutedForeground },
                ]}
              >
                {t === "signin" ? "Sign In" : "Sign Up"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.formSection}>
          <View
            style={[
              styles.inputWrap,
              {
                backgroundColor: colors.input,
                borderColor: emailValid ? colors.primary : colors.border,
              },
            ]}
          >
            <Feather
              name="mail"
              size={18}
              color={emailValid ? colors.primary : colors.mutedForeground}
            />
            <TextInput
              style={[styles.input, { color: colors.foreground }]}
              placeholder="Gmail address"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={setEmail}
              returnKeyType="next"
            />
            {email.length > 0 && (
              <TouchableOpacity onPress={() => setEmail("")}>
                <Feather name="x" size={16} color={colors.mutedForeground} />
              </TouchableOpacity>
            )}
          </View>

          {!isAdmin && (
            <View
              style={[
                styles.inputWrap,
                {
                  backgroundColor: colors.input,
                  borderColor: password.length >= 6 ? colors.primary : colors.border,
                },
              ]}
            >
              <Feather
                name="lock"
                size={18}
                color={password.length >= 6 ? colors.primary : colors.mutedForeground}
              />
              <TextInput
                style={[styles.input, { color: colors.foreground }]}
                placeholder="Password (min 6 characters)"
                placeholderTextColor={colors.mutedForeground}
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                returnKeyType="done"
                onSubmitEditing={tab === "signin" ? handleSignIn : handleSignUp}
              />
              <TouchableOpacity onPress={() => setShowPassword((v) => !v)}>
                <Feather
                  name={showPassword ? "eye-off" : "eye"}
                  size={16}
                  color={colors.mutedForeground}
                />
              </TouchableOpacity>
            </View>
          )}

          {isAdmin && (
            <View style={[styles.adminBadge, { backgroundColor: colors.secondary }]}>
              <Feather name="shield" size={14} color={colors.primary} />
              <Text style={[styles.adminBadgeText, { color: colors.primary }]}>
                Admin account detected — no password required
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.continueBtn, { backgroundColor: canSubmit ? colors.primary : colors.muted }]}
            onPress={tab === "signin" ? handleSignIn : handleSignUp}
            disabled={loading || !canSubmit}
            activeOpacity={0.85}
          >
            <View style={styles.btnRow}>
              {loading ? (
                <Text style={[styles.btnText, { color: canSubmit ? "#fff" : colors.mutedForeground }]}>
                  Please wait...
                </Text>
              ) : (
                <>
                  <Text style={[styles.btnText, { color: canSubmit ? "#fff" : colors.mutedForeground }]}>
                    {tab === "signin" ? "Sign In" : "Continue to Sign Up"}
                  </Text>
                  <Feather
                    name="arrow-right"
                    size={18}
                    color={canSubmit ? "#fff" : colors.mutedForeground}
                  />
                </>
              )}
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.trustRow}>
          {[
            { icon: "mail" as const, text: "Gmail Login" },
            { icon: "zap" as const, text: "Instant Points" },
            { icon: "dollar-sign" as const, text: "UPI Payout" },
          ].map(({ icon, text }) => (
            <View key={text} style={styles.trustItem}>
              <Feather name={icon} size={14} color={colors.primary} />
              <Text style={[styles.trustText, { color: colors.mutedForeground }]}>{text}</Text>
            </View>
          ))}
        </View>

        <Text
          style={[
            styles.disclaimer,
            { color: colors.mutedForeground, paddingBottom: insets.bottom + 20 },
          ]}
        >
          By continuing you agree to our Terms of Service and Privacy Policy
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: { flex: 1, paddingHorizontal: 24 },
  topSection: { alignItems: "center", marginBottom: 32 },
  logoWrap: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  appName: { fontSize: 30, fontFamily: "Inter_700Bold", marginBottom: 6 },
  tagline: { fontSize: 15, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22 },
  tabRow: {
    flexDirection: "row",
    borderRadius: 14,
    padding: 4,
    marginBottom: 20,
  },
  tabBtn: { flex: 1, paddingVertical: 10, alignItems: "center", borderRadius: 10 },
  tabBtnActive: { shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  tabText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  formSection: { gap: 12, marginBottom: 28 },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    height: 56,
    paddingHorizontal: 16,
  },
  input: { flex: 1, fontSize: 16, fontFamily: "Inter_400Regular" },
  adminBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  adminBadgeText: { flex: 1, fontSize: 13, fontFamily: "Inter_500Medium" },
  continueBtn: {
    height: 56,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  btnRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  btnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  trustRow: { flexDirection: "row", justifyContent: "center", gap: 24, marginBottom: 20 },
  trustItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  trustText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  disclaimer: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 18 },
});
