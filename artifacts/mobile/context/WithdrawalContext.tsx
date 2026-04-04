import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";

export type WithdrawalStatus = "pending" | "approved" | "paid" | "rejected";

export interface Withdrawal {
  id: string;
  userId: string;
  userName: string;
  points: number;
  amountUsd: number;
  status: WithdrawalStatus;
  requestedAt: string;
  approvedAt?: string;
  paidAt?: string;
  upiId: string;
}

interface WithdrawalContextValue {
  withdrawals: Withdrawal[];
  userWithdrawals: Withdrawal[];
  allWithdrawals: Withdrawal[];
  recentPaid: Withdrawal[];
  totalPaidToday: number;
  totalPaidThisMonth: number;
  requestWithdrawal: (points: number) => Promise<boolean>;
  updateWithdrawalStatus: (id: string, status: WithdrawalStatus) => Promise<void>;
  isLoading: boolean;
}

const WithdrawalContext = createContext<WithdrawalContextValue | null>(null);

const WITHDRAWALS_KEY = "trust_rewards_withdrawals";
const POINTS_PER_USD = 333.33;
const MIN_WITHDRAWAL_USD = 5;

function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

const MOCK_PAID: Withdrawal[] = [
  {
    id: "m1", userId: "u1", userName: "Rahul K.", points: 1667, amountUsd: 5, status: "paid",
    requestedAt: new Date(Date.now() - 3600000).toISOString(), paidAt: new Date(Date.now() - 1800000).toISOString(),
    upiId: "rahul@upi",
  },
  {
    id: "m2", userId: "u2", userName: "Priya S.", points: 2334, amountUsd: 7, status: "paid",
    requestedAt: new Date(Date.now() - 7200000).toISOString(), paidAt: new Date(Date.now() - 3600000).toISOString(),
    upiId: "priya@upi",
  },
  {
    id: "m3", userId: "u3", userName: "Amit V.", points: 2000, amountUsd: 6, status: "paid",
    requestedAt: new Date(Date.now() - 10800000).toISOString(), paidAt: new Date(Date.now() - 7200000).toISOString(),
    upiId: "amit@upi",
  },
  {
    id: "m4", userId: "u4", userName: "Sneha R.", points: 3334, amountUsd: 10, status: "paid",
    requestedAt: new Date(Date.now() - 86400000).toISOString(), paidAt: new Date(Date.now() - 82800000).toISOString(),
    upiId: "sneha@upi",
  },
  {
    id: "m5", userId: "u5", userName: "Kiran M.", points: 1667, amountUsd: 5, status: "paid",
    requestedAt: new Date(Date.now() - 172800000).toISOString(), paidAt: new Date(Date.now() - 169200000).toISOString(),
    upiId: "kiran@upi",
  },
];

export function WithdrawalProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([...MOCK_PAID]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadWithdrawals();
  }, [user?.id]);

  async function loadWithdrawals() {
    try {
      const stored = await AsyncStorage.getItem(WITHDRAWALS_KEY);
      const saved: Withdrawal[] = stored ? JSON.parse(stored) : [];
      setWithdrawals([...MOCK_PAID, ...saved]);
    } catch {}
    setIsLoading(false);
  }

  async function saveWithdrawals(list: Withdrawal[]) {
    const realOnly = list.filter((w) => !MOCK_PAID.find((m) => m.id === w.id));
    await AsyncStorage.setItem(WITHDRAWALS_KEY, JSON.stringify(realOnly));
  }

  const userWithdrawals = withdrawals.filter((w) => w.userId === user?.id);
  const allWithdrawals = withdrawals;

  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const recentPaid = withdrawals.filter((w) => w.status === "paid").slice(-10).reverse();
  const totalPaidToday = withdrawals
    .filter((w) => w.status === "paid" && new Date(w.paidAt || w.requestedAt) >= startOfDay)
    .reduce((sum, w) => sum + w.amountUsd, 0);
  const totalPaidThisMonth = withdrawals
    .filter((w) => w.status === "paid" && new Date(w.paidAt || w.requestedAt) >= startOfMonth)
    .reduce((sum, w) => sum + w.amountUsd, 0);

  async function requestWithdrawal(points: number): Promise<boolean> {
    if (!user) return false;
    const amountUsd = points / POINTS_PER_USD;
    if (amountUsd < MIN_WITHDRAWAL_USD) return false;

    const newWithdrawal: Withdrawal = {
      id: generateId(),
      userId: user.id,
      userName: user.name,
      points,
      amountUsd: parseFloat(amountUsd.toFixed(2)),
      status: "pending",
      requestedAt: new Date().toISOString(),
      upiId: user.upiId,
    };

    const updated = [...withdrawals, newWithdrawal];
    setWithdrawals(updated);
    await saveWithdrawals(updated);
    return true;
  }

  async function updateWithdrawalStatus(id: string, status: WithdrawalStatus) {
    const updated = withdrawals.map((w) => {
      if (w.id !== id) return w;
      const now = new Date().toISOString();
      return {
        ...w,
        status,
        approvedAt: status === "approved" ? now : w.approvedAt,
        paidAt: status === "paid" ? now : w.paidAt,
      };
    });
    setWithdrawals(updated);
    await saveWithdrawals(updated);
  }

  return (
    <WithdrawalContext.Provider
      value={{
        withdrawals,
        userWithdrawals,
        allWithdrawals,
        recentPaid,
        totalPaidToday,
        totalPaidThisMonth,
        requestWithdrawal,
        updateWithdrawalStatus,
        isLoading,
      }}
    >
      {children}
    </WithdrawalContext.Provider>
  );
}

export function useWithdrawals() {
  const ctx = useContext(WithdrawalContext);
  if (!ctx) throw new Error("useWithdrawals must be used within WithdrawalProvider");
  return ctx;
}
