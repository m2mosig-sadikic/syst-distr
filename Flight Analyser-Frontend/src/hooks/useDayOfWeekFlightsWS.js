import { useEffect, useRef, useState } from "react";

export default function useDayOfWeekFlightsWS({
  url = window.location.hostname == "localhost" || window.location.hostname == "127.0.0.1"
    ? "ws://127.0.0.1:8000/ws/number"
    : " ws://" + window.location.host + "/ws/number",
  refreshInterval = 5000, // Intervalle de rafraîchissement en ms (5 secondes par défaut)
} = {}) {
  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const refreshIntervalRef = useRef(null);

  // Default data for 7 days (Mon-Sun)
  const [weeklyData, setWeeklyData] = useState([0, 0, 0, 0, 0, 0, 0]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const requestData = () => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      console.log("[Day of Week WS] Requesting day of week data");
      wsRef.current.send(
        JSON.stringify({
          command: "day_of_week",
        })
      );
    }
  };

  useEffect(() => {
    // Close existing WS first
    if (wsRef.current) {
      try {
        wsRef.current.close(1000, "reconnect");
      } catch (_) { }
      wsRef.current = null;
    }

    // Clear any existing intervals/timeouts
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    if (refreshIntervalRef.current) {
      clearInterval(refreshIntervalRef.current);
      refreshIntervalRef.current = null;
    }

    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => {
      setError(null);
      setIsLoading(true);
      console.log("[Day of Week WS] connected. Requesting initial data");

      // Première requête immédiate
      requestData();

      // Configuration d'un intervalle pour demander les données régulièrement
      refreshIntervalRef.current = setInterval(() => {
        requestData();
      }, refreshInterval);
    };

    ws.onmessage = (event) => {
      let data;
      try {
        data = JSON.parse(event.data);
      } catch (e) {
        console.error("[Day of Week WS] JSON parse error:", event.data);
        setError("Invalid JSON received from WebSocket.");
        setIsLoading(false);
        return;
      }

      console.log("[Day of Week WS] received:", data);

      if (Array.isArray(data)) {
        // Create array with 7 days, default to 0
        const daysArray = new Array(7).fill(0);

        // Fill in the data we received
        // day 1 = Monday (index 0), day 7 = Sunday (index 6)
        data.forEach((item) => {
          const dayIndex = item.day - 1; // Convert 1-based to 0-based index
          if (dayIndex >= 0 && dayIndex < 7) {
            daysArray[dayIndex] = Number(item.count);
          }
        });

        setWeeklyData(daysArray);
      }
      setIsLoading(false);

      // NE PAS fermer la connexion - gardez-la ouverte pour les mises à jour
    };

    ws.onerror = (err) => {
      console.error("[Day of Week WS] error:", err);
      setError("WebSocket error.");
      setIsLoading(false);
    };

    ws.onclose = (e) => {
      console.log("[Day of Week WS] closed:", e.code, e.reason);
      if (wsRef.current === ws) wsRef.current = null;

      // Clear interval when connection closes
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
        refreshIntervalRef.current = null;
      }

      // Tentative de reconnexion automatique après 3 secondes (sauf si c'est un unmount)
      if (e.code !== 1000 || e.reason !== "unmount") {
        console.log("[Day of Week WS] Attempting reconnection in 3s...");
        reconnectTimeoutRef.current = setTimeout(() => {
          console.log("[Day of Week WS] Reconnecting...");
          // La logique de reconnexion se fera via le useEffect qui se déclenchera
        }, 3000);
      }
    };

    return () => {
      // Cleanup lors du démontage du composant
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
        refreshIntervalRef.current = null;
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      if (wsRef.current) {
        try {
          wsRef.current.close(1000, "unmount");
        } catch (_) { }
        wsRef.current = null;
      }
    };
  }, [url, refreshInterval]);

  return {
    weeklyData,
    isLoading,
    error,
  };
}