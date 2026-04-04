import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";

export default function OtpScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { phone, isNew } = useLocalSearchParams<{ phone: string; isNew: string }>();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const refs = [
    useRef<TextInput>(null),
    useRef<TextInput>(null),
    useRef<TextInput>(null),
    useRef<TextInput>(null),
    useRef<TextInput>(null),
    useRef<TextInput>(null),
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  function handleChange(val: string, idx: number) {
    const digits = val.replace(/\D/g, "").slice(-1);
    const updated = [...otp];
    updated[idx] = digits;
    setOtp(updated);
    if (digits && idx < 5) {
      refs[idx + 1].current?.focus();
    }
  }

  function handleKeyPress(e: { nativeEvent: { key: string } }, idx: number) {
    if (e.nativeEvent.key === "Backspace" && !otp[idx] && idx > 0) {
      refs[idx - 1].current?.focus();
    }
  }

  async function handleVerify() {
    const code = otp.join("");
    if (code.length < 6) {
      Alert.alert("Invalid OTP", "Please enter the 6-digit OTP.");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    setLoading(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (isNew === "1") {
      router.replace({ pathname: "/register", params: { phone } });
    } else {
      router.replace("/(tabs)");
    }
  }

  const maskedPhone = phone
    ? `+91 ${phone.slice(0, 2)}****${phone.slice(-4)}`
    : "";

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top + 20 }]}>
      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <Feather name="arrow-left" size={22} color={colors.foreground} />
      </TouchableOpacity>

      <View style={styles.content}>
        <View style={[styles.iconWrap, { backgroundColor: colors.secondary }]}>
          <Feather name="message-circle" size={32} color={colors.primary} />
        </View>
        <Text style={[styles.title, { color: colors.foreground }]}>Verify OTP</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Enter the 6-digit code sent to{"\n"}
          <Text style={{ color: colors.primary, fontFamily: "Inter_600SemiBold" }}>{maskedPhone}</Text>
        </Text>

        <View style={styles.otpRow}>
          {otp.map((digit, idx) => (
            <TextInput
              key={idx}
              ref={refs[idx]}
              style={[
                styles.otpBox,
                {
                  backgroundColor: digit ? colors.secondary : colors.card,
                  borderColor: digit ? colors.primary : colors.border,
                  color: colors.foreground,
                },
              ]}
              value={digit}
              onChangeText={(v) => handleChange(v, idx)}
              onKeyPress={(e) => handleKeyPress(e, idx)}
              keyboardType="number-pad"
              maxLength={1}
              textAlign="center"
              autoFocus={idx === 0}
            />
          ))}
        </View>

        <TouchableOpacity
          style={[
            styles.verifyBtn,
            { backgroundColor: otp.join("").length === 6 ? colors.primary : colors.muted },
          ]}
          onPress={handleVerify}
          disabled={loading || otp.join("").length < 6}
          activeOpacity={0.85}
        >
          <Text style={[styles.verifyText, { color: otp.join("").length === 6 ? "#fff" : colors.mutedForeground }]}>
            {loading ? "Verifying..." : "Verify & Continue"}
          </Text>
        </TouchableOpacity>

        <View style={styles.resendRow}>
          {countdown > 0 ? (
            <Text style={[styles.resendText, { color: colors.mutedForeground }]}>
              Resend OTP in <Text style={{ color: colors.primary }}>{countdown}s</Text>
            </Text>
          ) : (
            <TouchableOpacity onPress={() => setCountdown(30)}>
              <Text style={[styles.resendText, { color: colors.primary }]}>Resend OTP</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={[styles.demoNote, { backgroundColor: colors.secondary }]}>
          <Feather name="info" size={14} color={colors.primary} />
          <Text style={[styles.demoText, { color: colors.mutedForeground }]}>
            Demo mode: enter any 6 digits to proceed
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24 },
  backBtn: { width: 40, height: 40, justifyContent: "center", marginBottom: 8 },
  content: { flex: 1, alignItems: "center", paddingTop: 20 },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  title: { fontSize: 26, fontFamily: "Inter_700Bold", marginBottom: 8 },
  subtitle: { fontSize: 15, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 24, marginBottom: 36 },
  otpRow: { flexDirection: "row", gap: 10, marginBottom: 32 },
  otpBox: {
    width: 48,
    height: 56,
    borderRadius: 12,
    borderWidth: 1.5,
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  verifyBtn: {
    width: "100%",
    height: 56,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  verifyText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  resendRow: { marginBottom: 24 },
  resendText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  demoNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  demoText: { fontSize: 13, fontFamily: "Inter_400Regular" },
});
