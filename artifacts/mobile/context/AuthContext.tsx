import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

export type UserRole = "user" | "admin";

export interface User {
  id: string;
  email: string;
  name: string;
  upiId: string;
  points: number;
  targetAmount: number;
  role: UserRole;
  adsToday: number;
  adsTotal: number;
  referralCode: string;
  referredBy?: string;
  createdAt: string;
}

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAdmin: boolean;
  loginAdmin: (email: string) => Promise<boolean>;
  loginUser: (email: string, password: string) => Promise<"ok" | "wrong_password" | "not_found">;
  registerUser: (email: string, password: string, name: string, upiId: string, referralCode?: string) => Promise<"ok" | "already_exists">;
  updateUser: (updates: Partial<User>) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const ADMIN_EMAIL = "websitemake2022@gmail.com";
const STORAGE_KEY = "trust_rewards_user";
const ALL_USERS_KEY = "trust_rewards_all_users";
const PASSWORDS_KEY = "trust_rewards_passwords";

function generateReferralCode(email: string): string {
  const part = email.split("@")[0].slice(-4).toUpperCase();
  return "TR" + part + Math.random().toString(36).substr(2, 3).toUpperCase();
}

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

async function getPasswords(): Promise<Record<string, string>> {
  try {
    const stored = await AsyncStorage.getItem(PASSWORDS_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

async function savePasswords(passwords: Record<string, string>) {
  await AsyncStorage.setItem(PASSWORDS_KEY, JSON.stringify(passwords));
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  async function loadUser() {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) setUser(JSON.parse(stored));
    } catch {}
    setIsLoading(false);
  }

  async function getAllUsers(): Promise<User[]> {
    try {
      const stored = await AsyncStorage.getItem(ALL_USERS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  async function saveAllUsers(users: User[]) {
    await AsyncStorage.setItem(ALL_USERS_KEY, JSON.stringify(users));
  }

  async function loginAdmin(email: string): Promise<boolean> {
    const normalised = email.trim().toLowerCase();
    if (normalised !== ADMIN_EMAIL) return false;
    const adminUser: User = {
      id: "admin",
      email: ADMIN_EMAIL,
      name: "Admin",
      upiId: "",
      points: 0,
      targetAmount: 0,
      role: "admin",
      adsToday: 0,
      adsTotal: 0,
      referralCode: "ADMIN",
      createdAt: new Date().toISOString(),
    };
    setUser(adminUser);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(adminUser));
    return true;
  }

  async function loginUser(email: string, password: string): Promise<"ok" | "wrong_password" | "not_found"> {
    const normalised = email.trim().toLowerCase();
    const users = await getAllUsers();
    const existing = users.find((u) => u.email === normalised);
    if (!existing) return "not_found";

    const passwords = await getPasswords();
    if (passwords[normalised] !== password) return "wrong_password";

    setUser(existing);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
    return "ok";
  }

  async function registerUser(
    email: string,
    password: string,
    name: string,
    upiId: string,
    referralCode?: string
  ): Promise<"ok" | "already_exists"> {
    const normalised = email.trim().toLowerCase();
    const users = await getAllUsers();
    if (users.find((u) => u.email === normalised)) return "already_exists";

    let bonusPoints = 0;
    if (referralCode) {
      const referrer = users.find((u) => u.referralCode === referralCode.trim().toUpperCase());
      if (referrer) bonusPoints = 10;
    }

    const newUser: User = {
      id: generateId(),
      email: normalised,
      name: name.trim(),
      upiId: upiId.trim(),
      points: bonusPoints,
      targetAmount: 5000,
      role: "user",
      adsToday: 0,
      adsTotal: 0,
      referralCode: generateReferralCode(normalised),
      referredBy: referralCode?.trim().toUpperCase(),
      createdAt: new Date().toISOString(),
    };

    const passwords = await getPasswords();
    passwords[normalised] = password;
    await savePasswords(passwords);
    await saveAllUsers([...users, newUser]);
    setUser(newUser);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
    return "ok";
  }

  async function updateUser(updates: Partial<User>) {
    if (!user) return;
    const updated = { ...user, ...updates };
    setUser(updated);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    const users = await getAllUsers();
    const idx = users.findIndex((u) => u.id === updated.id);
    if (idx >= 0) {
      users[idx] = updated;
      await saveAllUsers(users);
    }
  }

  async function logout() {
    setUser(null);
    await AsyncStorage.removeItem(STORAGE_KEY);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAdmin: user?.role === "admin",
        loginAdmin,
        loginUser,
        registerUser,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
