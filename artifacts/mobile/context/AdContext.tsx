import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { useAuth } from "./AuthContext";

interface AdLog {
  id: string;
  network: "admob" | "unity";
  timestamp: string;
  pointsRewarded: number;
}

interface AdContextValue {
  adLogs: AdLog[];
  admobTodayCount: number;
  unityTodayCount: number;
  totalTodayCount: number;
  admobLimit: number;
  unityLimit: number;
  cooldownRemaining: number;
  isOnCooldown: boolean;
  canWatchAdmob: boolean;
  canWatchUnity: boolean;
  watchAd: (network: "admob" | "unity") => Promise<boolean>;
}

const AdContext = createContext<AdContextValue | null>(null);

const ADMOB_LIMIT = 30;
const UNITY_LIMIT = 30;
const COOLDOWN_SECONDS = 30;
const AD_LOGS_KEY = "trust_rewards_ad_logs";

function todayKey() {
  return new Date().toDateString();
}

function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export function AdProvider({ children }: { children: React.ReactNode }) {
  const { user, updateUser } = useAuth();
  const [adLogs, setAdLogs] = useState<AdLog[]>([]);
  const [lastAdTime, setLastAdTime] = useState<number>(0);
  const [cooldownRemaining, setCooldownRemaining] = useState(0);
  const [isOnCooldown, setIsOnCooldown] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (user && user.role !== "admin") {
      loadAdLogs();
    }
  }, [user?.id]);

  useEffect(() => {
    if (isOnCooldown) {
      intervalRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - lastAdTime) / 1000);
        const remaining = Math.max(0, COOLDOWN_SECONDS - elapsed);
        setCooldownRemaining(remaining);
        if (remaining === 0) {
          setIsOnCooldown(false);
          if (intervalRef.current) clearInterval(intervalRef.current);
        }
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isOnCooldown, lastAdTime]);

  async function loadAdLogs() {
    try {
      const stored = await AsyncStorage.getItem(AD_LOGS_KEY + "_" + user!.id);
      if (stored) setAdLogs(JSON.parse(stored));
    } catch {}
  }

  function getTodayLogs(network: "admob" | "unity"): AdLog[] {
    const today = todayKey();
    return adLogs.filter(
      (log) => log.network === network && new Date(log.timestamp).toDateString() === today
    );
  }

  const admobTodayCount = getTodayLogs("admob").length;
  const unityTodayCount = getTodayLogs("unity").length;
  const totalTodayCount = admobTodayCount + unityTodayCount;
  const canWatchAdmob = admobTodayCount < ADMOB_LIMIT && !isOnCooldown;
  const canWatchUnity = unityTodayCount < UNITY_LIMIT && !isOnCooldown;

  async function watchAd(network: "admob" | "unity"): Promise<boolean> {
    if (!user) return false;
    if (network === "admob" && admobTodayCount >= ADMOB_LIMIT) return false;
    if (network === "unity" && unityTodayCount >= UNITY_LIMIT) return false;
    if (isOnCooldown) return false;

    const now = Date.now();
    setLastAdTime(now);
    setIsOnCooldown(true);
    setCooldownRemaining(COOLDOWN_SECONDS);

    const newLog: AdLog = {
      id: generateId(),
      network,
      timestamp: new Date().toISOString(),
      pointsRewarded: 1,
    };

    const updatedLogs = [...adLogs, newLog];
    setAdLogs(updatedLogs);
    await AsyncStorage.setItem(AD_LOGS_KEY + "_" + user.id, JSON.stringify(updatedLogs));

    await updateUser({
      points: user.points + 1,
      adsToday: user.adsToday + 1,
      adsTotal: user.adsTotal + 1,
    });

    return true;
  }

  return (
    <AdContext.Provider
      value={{
        adLogs,
        admobTodayCount,
        unityTodayCount,
        totalTodayCount,
        admobLimit: ADMOB_LIMIT,
        unityLimit: UNITY_LIMIT,
        cooldownRemaining,
        isOnCooldown,
        canWatchAdmob,
        canWatchUnity,
        watchAd,
      }}
    >
      {children}
    </AdContext.Provider>
  );
}

export function useAds() {
  const ctx = useContext(AdContext);
  if (!ctx) throw new Error("useAds must be used within AdProvider");
  return ctx;
}
