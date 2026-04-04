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

const CONFIG_KEY = "trust_rewards_ads_config";

interface AdsConfig {
  admobAppId: string;
  admobRewardedAdUnit: string;
  unityGameId: string;
  unityPlacementId: string;
  testMode: boolean;
  admobEnabled: boolean;
  unityEnabled: boolean;
}

const DEFAULT_CONFIG: AdsConfig = {
  admobAppId: "",
  admobRewardedAdUnit: "",
  unityGameId: "",
  unityPlacementId: "rewardedVideo",
  testMode: true,
  admobEnabled: true,
  unityEnabled: true,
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

export default function AdsConfigScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [config, setConfig] = useState<AdsConfig>(DEFAULT_CONFIG);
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

  function update<K extends keyof AdsConfig>(key: K, value: AdsConfig[K]) {
    setConfig((c) => ({ ...c, [key]: value }));
    setSaved(false);
  }

  async function handleSave() {
    setLoading(true);
    await AsyncStorage.setItem(CONFIG_KEY, JSON.stringify(config));
    setLoading(false);
    setSaved(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert("Saved", "Ad network configuration has been saved successfully.");
  }

  async function handleReset() {
    Alert.alert("Reset Config", "This will clear all ad configuration. Continue?", [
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
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Ad Network Config</Text>
        <TouchableOpacity
          onPress={handleReset}
          style={[styles.resetBtn, { backgroundColor: "#FEE2E2" }]}
        >
          <Feather name="rotate-ccw" size={16} color="#EF4444" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: "#4285F418" }]}>
              <Feather name="play-circle" size={20} color="#4285F4" />
            </View>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Google AdMob</Text>
            <Switch
              value={config.admobEnabled}
              onValueChange={(v) => update("admobEnabled", v)}
              trackColor={{ false: colors.muted, true: colors.primary + "80" }}
              thumbColor={config.admobEnabled ? colors.primary : colors.mutedForeground}
            />
          </View>

          <ConfigField
            label="App ID"
            hint="Format: ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX"
            value={config.admobAppId}
            onChange={(v) => update("admobAppId", v)}
            placeholder="ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX"
          />
          <ConfigField
            label="Rewarded Ad Unit ID"
            hint="Format: ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX"
            value={config.admobRewardedAdUnit}
            onChange={(v) => update("admobRewardedAdUnit", v)}
            placeholder="ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX"
          />
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: "#222C4B18" }]}>
              <Feather name="zap" size={20} color="#222C4B" />
            </View>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Unity Ads</Text>
            <Switch
              value={config.unityEnabled}
              onValueChange={(v) => update("unityEnabled", v)}
              trackColor={{ false: colors.muted, true: colors.primary + "80" }}
              thumbColor={config.unityEnabled ? colors.primary : colors.mutedForeground}
            />
          </View>

          <ConfigField
            label="Game ID"
            hint="Found in your Unity Dashboard under Monetization"
            value={config.unityGameId}
            onChange={(v) => update("unityGameId", v)}
            placeholder="e.g. 1234567"
          />
          <ConfigField
            label="Rewarded Placement ID"
            hint="Default is 'rewardedVideo' unless you set a custom one"
            value={config.unityPlacementId}
            onChange={(v) => update("unityPlacementId", v)}
            placeholder="rewardedVideo"
          />
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Test Mode</Text>
          <View style={[styles.toggleRow, { backgroundColor: colors.muted }]}>
            <View style={styles.toggleInfo}>
              <Feather name="toggle-left" size={18} color={config.testMode ? colors.success || "#10B981" : colors.mutedForeground} />
              <View>
                <Text style={[styles.toggleLabel, { color: colors.foreground }]}>
                  Test Mode {config.testMode ? "ON" : "OFF"}
                </Text>
                <Text style={[styles.toggleHint, { color: colors.mutedForeground }]}>
                  {config.testMode
                    ? "Using test ads — no real revenue. Turn off for production."
                    : "Using live ads — real revenue will be generated."}
                </Text>
              </View>
            </View>
            <Switch
              value={config.testMode}
              onValueChange={(v) => update("testMode", v)}
              trackColor={{ false: "#EF444450", true: "#10B98150" }}
              thumbColor={config.testMode ? "#10B981" : "#EF4444"}
            />
          </View>

          {!config.testMode && (
            <View style={[styles.warningBox, { backgroundColor: "#FEF3C7", borderColor: "#F59E0B" }]}>
              <Feather name="alert-triangle" size={16} color="#F59E0B" />
              <Text style={[styles.warningText, { color: "#92400E" }]}>
                Live mode is active. Make sure your App ID and Ad Unit IDs are correct before publishing.
              </Text>
            </View>
          )}
        </View>

        <View style={[styles.statusCard, { backgroundColor: config.testMode ? "#ECFDF5" : "#EFF6FF", borderColor: config.testMode ? "#10B981" : colors.primary }]}>
          <Feather name="info" size={16} color={config.testMode ? "#10B981" : colors.primary} />
          <Text style={[styles.statusText, { color: config.testMode ? "#065F46" : "#1E40AF" }]}>
            {config.admobEnabled && config.unityEnabled
              ? "Both AdMob and Unity Ads are enabled."
              : config.admobEnabled
              ? "Only AdMob is enabled."
              : config.unityEnabled
              ? "Only Unity Ads is enabled."
              : "All ad networks are disabled. Users cannot earn points."}
          </Text>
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
  section: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 14 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  sectionIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  sectionTitle: { flex: 1, fontSize: 15, fontFamily: "Inter_600SemiBold" },
  toggleRow: { flexDirection: "row", alignItems: "center", borderRadius: 12, padding: 14, gap: 12 },
  toggleInfo: { flex: 1, flexDirection: "row", alignItems: "flex-start", gap: 10 },
  toggleLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  toggleHint: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18, marginTop: 2 },
  warningBox: { flexDirection: "row", alignItems: "flex-start", gap: 10, padding: 12, borderRadius: 10, borderWidth: 1 },
  warningText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
  statusCard: { flexDirection: "row", alignItems: "flex-start", gap: 10, padding: 14, borderRadius: 12, borderWidth: 1 },
  statusText: { flex: 1, fontSize: 13, fontFamily: "Inter_500Medium", lineHeight: 20 },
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
