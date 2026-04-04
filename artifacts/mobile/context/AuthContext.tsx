import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

export type UserRole = "user" | "admin";

export interface User {
  id: string;
  phone: string;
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
  login: (phone: string) => Promise<"admin" | "new_user" | "existing_user">;
  completeRegistration: (name: string, upiId: string, referralCode?: string) => Promise<void>;
  updateUser: (updates: Partial<User>) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const ADMIN_PHONE = "9010693756";
const STORAGE_KEY = "trust_rewards_user";
const ALL_USERS_KEY = "trust_rewards_all_users";

function generateReferralCode(phone: string): string {
  return "TR" + phone.slice(-4) + Math.random().toString(36).substr(2, 4).toUpperCase();
}

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pendingPhone, setPendingPhone] = useState<string | null>(null);

  useEffect(() => {
    loadUser();
  }, []);

  async function loadUser() {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setUser(JSON.parse(stored));
      }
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

  async function login(phone: string): Promise<"admin" | "new_user" | "existing_user"> {
    const cleaned = phone.replace(/\D/g, "");
    if (cleaned === ADMIN_PHONE) {
      const adminUser: User = {
        id: "admin",
        phone: cleaned,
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
      return "admin";
    }

    setPendingPhone(cleaned);
    const users = await getAllUsers();
    const existing = users.find((u) => u.phone === cleaned);
    if (existing) {
      return "existing_user";
    }
    return "new_user";
  }

  async function completeRegistration(name: string, upiId: string, referredBy?: string) {
    const phone = pendingPhone!;
    const users = await getAllUsers();
    const existing = users.find((u) => u.phone === phone);

    if (existing) {
      setUser(existing);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
      setPendingPhone(null);
      return;
    }

    const newUser: User = {
      id: generateId(),
      phone,
      name,
      upiId,
      points: referredBy ? 10 : 0,
      targetAmount: 5000,
      role: "user",
      adsToday: 0,
      adsTotal: 0,
      referralCode: generateReferralCode(phone),
      referredBy,
      createdAt: new Date().toISOString(),
    };

    const updatedUsers = [...users, newUser];
    await saveAllUsers(updatedUsers);
    setUser(newUser);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
    setPendingPhone(null);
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
        login,
        completeRegistration,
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
