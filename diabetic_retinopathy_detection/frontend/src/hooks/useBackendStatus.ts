import { useState, useEffect, useCallback } from "react";
import { checkBackendHealth } from "../services/api";

export function useBackendStatus(interval = 10000) {
  const [isOnline, setIsOnline] = useState<boolean | null>(null);

  const check = useCallback(async () => {
    const online = await checkBackendHealth();
    setIsOnline(online);
  }, []);

  useEffect(() => {
    check();
    const id = setInterval(check, interval);
    return () => clearInterval(id);
  }, [check, interval]);

  return isOnline;
}
