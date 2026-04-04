import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";

const CONFIG_KEY = "trust_rewards_firebase_config";

interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId: string;
  fcmServerKey: string;
  otpEnabled: boolean;
  fcmEnabled: boolean;
}

const DEFAULT_CONFIG: FirebaseConfig = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: "",
  measurementId: "",
  fcmServerKey: "",
  otpEnabled: true,
  fcmEnabled: true,
};

interface FieldProps {
  label: string;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  secure?: boolean;
}

function ConfigField({ label, hint, value, onChange, placeholder, secure }: FieldProps) {
  const colors = useColors();
  const [visible, setVisible] = useState(!secure);

  return (
    <View style={fieldStyles.wrap}>
      <Text style={[fieldStyles.label, { color: colors.foreground }]}>{label}</Text>
      {hint && (
        <Text style={[fieldStyles.hint, { color: colors.mutedForeground }]}>{hint}</Text>
      )}
      <View
        style={[
          fieldStyles.inputRow,
          { backgroundColor: colors.input, borderColor: value ? colors.primary : colors.border },
        ]}
      >
        <TextInput
          style={[fieldStyles.input, { color: colors.foreground }]}
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={colors.mutedForeground}
          autoCapitalize="none"
          autoCorrect={false}
          secureTextEntry={secure && !visible}
        />
        {secure && (
          <TouchableOpacity onPress={() => setVisible((v) => !v)} style={fieldStyles.eyeBtn}>
            <Feather name={visible ? "eye-off" : "eye"} size={16} color={colors.mutedForeground} />
          </TouchableOpacity>
        )}
        {value.length > 0 && (
          <TouchableOpacity onPress={() => onChange("")} style={fieldStyles.clearBtn}>
            <Feather name="x" size={14} color={colors.mutedForeground} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const fieldStyles = StyleSheet.create({
  wrap: { gap: 4 },
  label: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  hint: { fontSize: 11, fontFamily: "Inter_400Regular", lineHeight: 16 },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1.5,
    minHeight: 48,
    paddingHorizontal: 14,
  },
  input: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", paddingVertical: 12 },
  eyeBtn: { padding: 4 },
  clearBtn: { padding: 4, marginLeft: 4 },
});

function SectionToggle({
  icon,
  iconColor,
  title,
  description,
  value,
  onChange,
}: {
  icon: keyof typeof Feather.glyphMap;
  iconColor: string;
  title: string;
  description: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  const colors = useColors();
  return (
    <View style={[toggleStyles.row, { backgroundColor: colors.muted }]}>
      <View style={[toggleStyles.icon, { backgroundColor: iconColor + "18" }]}>
        <Feather name={icon} size={18} color={iconColor} />
      </View>
      <View style={toggleStyles.content}>
        <Text style={[toggleStyles.title, { color: colors.foreground }]}>{title}</Text>
        <Text style={[toggleStyles.desc, { color: colors.mutedForeground }]}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: colors.muted, true: colors.primary + "80" }}
        thumbColor={value ? colors.primary : colors.mutedForeground}
      />
    </View>
  );
}

const toggleStyles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 12, padding: 14 },
  icon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  content: { flex: 1 },
  title: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  desc: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2, lineHeight: 18 },
});

export default function FirebaseConfigScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [config, setConfig] = useState<FirebaseConfig>(DEFAULT_CONFIG);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadConfig();
  }, []);

  async function loadConfig() {
    try {
      const stored = await AsyncStorage.getItem(CONFIG_KEY);
      if (stored) setConfig({ ...DEFAULT_CONFIG, ...JSON.parse(stored) });
    } catch {}
    setLoading(false);
  }

  function update<K extends keyof FirebaseConfig>(key: K, value: FirebaseConfig[K]) {
    setConfig((c) => ({ ...c, [key]: value }));
    setSaved(false);
  }

  async function handleSave() {
    if (!config.apiKey || !config.projectId) {
      Alert.alert("Required Fields", "API Key and Project ID are required to save.");
      return;
    }
    setLoading(true);
    await AsyncStorage.setItem(CONFIG_KEY, JSON.stringify(config));
    setLoading(false);
    setSaved(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert("Saved", "Firebase configuration has been saved successfully.");
  }

  async function handleReset() {
    Alert.alert("Reset Config", "This will clear all Firebase configuration. Continue?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Reset",
        style: "destructive",
        onPress: async () => {
          setConfig(DEFAULT_CONFIG);
          await AsyncStorage.removeItem(CONFIG_KEY);
          setSaved(false);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        },
      },
    ]);
  }

  const filledCount = [
    config.apiKey,
    config.authDomain,
    config.projectId,
    config.storageBucket,
    config.messagingSenderId,
    config.appId,
  ].filter(Boolean).length;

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
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Firebase Config</Text>
        <TouchableOpacity
          onPress={handleReset}
          style={[styles.resetBtn, { backgroundColor: "#FEE2E2" }]}
        >
          <Feather name="rotate-ccw" size={16} color="#EF4444" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.progressCard, { backgroundColor: colors.secondary }]}>
          <View style={styles.progressTop}>
            <View style={[styles.firebaseIcon, { backgroundColor: "#FF6D0018" }]}>
              <Feather name="database" size={18} color="#FF6D00" />
            </View>
            <View style={styles.progressInfo}>
              <Text style={[styles.progressTitle, { color: colors.foreground }]}>
                Firebase Project Setup
              </Text>
              <Text style={[styles.progressSub, { color: colors.mutedForeground }]}>
                {filledCount}/6 core fields configured
              </Text>
            </View>
            <View
              style={[
                styles.progressBadge,
                { backgroundColor: filledCount === 6 ? "#10B981" : "#F59E0B" },
              ]}
            >
              <Text style={styles.progressBadgeText}>
                {filledCount === 6 ? "Ready" : `${filledCount}/6`}
              </Text>
            </View>
          </View>
          <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${(filledCount / 6) * 100}%` as any,
                  backgroundColor: filledCount === 6 ? "#10B981" : colors.primary,
                },
              ]}
            />
          </View>
          <Text style={[styles.progressHint, { color: colors.mutedForeground }]}>
            Get these values from Firebase Console → Project Settings → Your Apps
          </Text>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Core Configuration</Text>
          <ConfigField
            label="API Key *"
            hint="Firebase Web API Key (starts with 'AIzaSy...')"
            value={config.apiKey}
            onChange={(v) => update("apiKey", v)}
            placeholder="AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
            secure
          />
          <ConfigField
            label="Auth Domain *"
            hint="Format: your-project-id.firebaseapp.com"
            value={config.authDomain}
            onChange={(v) => update("authDomain", v)}
            placeholder="your-project.firebaseapp.com"
          />
          <ConfigField
            label="Project ID *"
            hint="Your Firebase project's unique identifier"
            value={config.projectId}
            onChange={(v) => update("projectId", v)}
            placeholder="your-project-id"
          />
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Storage & Messaging</Text>
          <ConfigField
            label="Storage Bucket *"
            hint="Format: your-project-id.appspot.com"
            value={config.storageBucket}
            onChange={(v) => update("storageBucket", v)}
            placeholder="your-project.appspot.com"
          />
          <ConfigField
            label="Messaging Sender ID *"
            hint="Found in Project Settings → Cloud Messaging"
            value={config.messagingSenderId}
            onChange={(v) => update("messagingSenderId", v)}
            placeholder="123456789012"
          />
          <ConfigField
            label="App ID *"
            hint="Format: 1:XXXXXXX:android:XXXXXXXXXXXXXXXX"
            value={config.appId}
            onChange={(v) => update("appId", v)}
            placeholder="1:XXXXXXX:android:XXXXXXXXXXXXXXXX"
          />
          <ConfigField
            label="Measurement ID (Optional)"
            hint="For Google Analytics — starts with 'G-'"
            value={config.measurementId}
            onChange={(v) => update("measurementId", v)}
            placeholder="G-XXXXXXXXXX"
          />
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Push Notifications (FCM)</Text>
          <ConfigField
            label="FCM Server Key"
            hint="Cloud Messaging → Legacy Server Key (for sending push notifications)"
            value={config.fcmServerKey}
            onChange={(v) => update("fcmServerKey", v)}
            placeholder="AAAA-XXXXXXXXXXX:APA91bXXX..."
            secure
          />
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Feature Toggles</Text>
          <SectionToggle
            icon="phone"
            iconColor="#1565C0"
            title="Phone OTP Authentication"
            description="Enable Firebase Phone Auth for user login and verification"
            value={config.otpEnabled}
            onChange={(v) => update("otpEnabled", v)}
          />
          <SectionToggle
            icon="bell"
            iconColor="#FF6D00"
            title="Push Notifications (FCM)"
            description="Send reward and withdrawal notifications to users"
            value={config.fcmEnabled}
            onChange={(v) => update("fcmEnabled", v)}
          />
        </View>

        <View style={[styles.helpCard, { backgroundColor: colors.secondary }]}>
          <View style={styles.helpHeader}>
            <Feather name="help-circle" size={16} color={colors.primary} />
            <Text style={[styles.helpTitle, { color: colors.primary }]}>Where to find these values?</Text>
          </View>
          {[
            "Go to console.firebase.google.com",
            "Open your project → click the gear icon",
            "Go to Project Settings → Your apps",
            "Select your Android app or add one",
            "Copy the Firebase SDK snippet values",
          ].map((step, i) => (
            <View key={i} style={styles.helpStep}>
              <View style={[styles.helpNum, { backgroundColor: colors.primary }]}>
                <Text style={styles.helpNumText}>{i + 1}</Text>
              </View>
              <Text style={[styles.helpText, { color: colors.foreground }]}>{step}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: saved ? "#10B981" : colors.primary }]}
          onPress={handleSave}
          disabled={loading}
          activeOpacity={0.85}
        >
          <Feather name={saved ? "check" : "save"} size={18} color="#fff" />
          <Text style={styles.saveBtnText}>{saved ? "Saved!" : "Save Configuration"}</Text>
        </TouchableOpacity>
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
    gap: 12,
  },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, fontSize: 18, fontFamily: "Inter_600SemiBold" },
  resetBtn: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  scroll: { padding: 16, gap: 14, paddingBottom: 40 },
  progressCard: { borderRadius: 16, padding: 16, gap: 10 },
  progressTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  firebaseIcon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  progressInfo: { flex: 1 },
  progressTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  progressSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  progressBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  progressBadgeText: { color: "#fff", fontSize: 12, fontFamily: "Inter_600SemiBold" },
  progressBar: { height: 6, borderRadius: 3, overflow: "hidden" },
  progressFill: { height: 6, borderRadius: 3 },
  progressHint: { fontSize: 11, fontFamily: "Inter_400Regular", lineHeight: 16 },
  section: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 14 },
  sectionTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  helpCard: { borderRadius: 16, padding: 16, gap: 10 },
  helpHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 },
  helpTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  helpStep: { flexDirection: "row", alignItems: "center", gap: 10 },
  helpNum: { width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  helpNumText: { color: "#fff", fontSize: 11, fontFamily: "Inter_700Bold" },
  helpText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular" },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 54,
    borderRadius: 14,
  },
  saveBtnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
