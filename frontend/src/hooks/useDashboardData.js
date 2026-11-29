import { useEffect, useState } from "react";
import { mockDashboard } from "../mocks/dashboard.mock";
// import { api } from "../lib/api"; // swap in once GET /api/dashboard exists

export function useDashboardData() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    // Simulated network latency so loading states are real to build
    // against, not just theoretical. Replace this block with:
    //   const { data } = await api.get("/dashboard");
    const timer = setTimeout(() => {
      if (!cancelled) {
        setData(mockDashboard);
        setLoading(false);
      }
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  return { data, loading };
}
