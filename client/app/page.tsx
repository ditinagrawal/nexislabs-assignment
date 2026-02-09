"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./contexts/auth-context";

export default function Home() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated) {
      router.push("/tasks");
    } else {
      router.push("/login");
    }
  }, [isAuthenticated, router]);

  return <div className="p-4">Redirecting...</div>;
}
