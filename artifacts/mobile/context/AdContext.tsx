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
  admobCooldown: number;
  unityCooldown: number;
  isAdmobOnCooldown: boolean;
  isUnityOnCooldown: boolean;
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

  const [lastAdmobTime, setLastAdmobTime] = useState(0);
  const [lastUnityTime, setLastUnityTime] = useState(0);
  const [admobCooldown, setAdmobCooldown] = useState(0);
  const [unityCooldown, setUnityCooldown] = useState(0);

  const admobIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const unityIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (user && user.role !== "admin") loadAdLogs();
  }, [user?.id]);

  useEffect(() => {
    if (admobCooldown > 0) {
      if (admobIntervalRef.current) clearInterval(admobIntervalRef.current);
      admobIntervalRef.current = setInterval(() => {
        setAdmobCooldown((c) => {
          if (c <= 1) {
            clearInterval(admobIntervalRef.current!);
            return 0;
          }
          return c - 1;
        });
      }, 1000);
    }
    return () => { if (admobIntervalRef.current) clearInterval(admobIntervalRef.current); };
  }, [lastAdmobTime]);

  useEffect(() => {
    if (unityCooldown > 0) {
      if (unityIntervalRef.current) clearInterval(unityIntervalRef.current);
      unityIntervalRef.current = setInterval(() => {
        setUnityCooldown((c) => {
          if (c <= 1) {
            clearInterval(unityIntervalRef.current!);
            return 0;
          }
          return c - 1;
        });
      }, 1000);
    }
    return () => { if (unityIntervalRef.current) clearInterval(unityIntervalRef.current); };
  }, [lastUnityTime]);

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
  const isAdmobOnCooldown = admobCooldown > 0;
  const isUnityOnCooldown = unityCooldown > 0;
  const canWatchAdmob = admobTodayCount < ADMOB_LIMIT && !isAdmobOnCooldown;
  const canWatchUnity = unityTodayCount < UNITY_LIMIT && !isUnityOnCooldown;

  async function watchAd(network: "admob" | "unity"): Promise<boolean> {
    if (!user) return false;
    if (network === "admob") {
      if (admobTodayCount >= ADMOB_LIMIT || isAdmobOnCooldown) return false;
      setLastAdmobTime(Date.now());
      setAdmobCooldown(COOLDOWN_SECONDS);
    } else {
      if (unityTodayCount >= UNITY_LIMIT || isUnityOnCooldown) return false;
      setLastUnityTime(Date.now());
      setUnityCooldown(COOLDOWN_SECONDS);
    }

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
      points: (user.points ?? 0) + 1,
      adsToday: (user.adsToday ?? 0) + 1,
      adsTotal: (user.adsTotal ?? 0) + 1,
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
        admobCooldown,
        unityCooldown,
        isAdmobOnCooldown,
        isUnityOnCooldown,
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
