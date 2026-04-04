import { router } from "expo-router";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";

export default function Index() {
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (user?.role === "admin") {
      router.replace("/(admin)/dashboard");
    } else if (user) {
      router.replace("/(tabs)");
    } else {
      router.replace("/login");
    }
  }, [user, isLoading]);

  return null;
}
