"use client";

import { useEffect, useState, useCallback } from "react";

interface SubscriptionStatusResponse {
  isProActive: boolean;
  subscription?: {
    id: string;
    planName: string | null;
    status: string | null;
    startDate: string | null;
    endDate: string | null;
    isActive: boolean;
  } | null;
  userId?: string;
}

export function useProStatus() {
  const [isPro, setIsPro] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch("/api/subscription/status");
      if (!res.ok) {
        throw new Error("Failed to check subscription status");
      }
      const data: SubscriptionStatusResponse = await res.json();
      setIsPro(Boolean(data.isProActive));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Subscription status error");
      setIsPro(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  return { isPro, loading, error, refresh: fetchStatus };
}
