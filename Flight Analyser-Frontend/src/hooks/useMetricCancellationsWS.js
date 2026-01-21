import { useEffect, useRef, useState } from "react";

export default function useMetricCancellationsWS({
  url = window.location.hostname == "localhost" || window.location.hostname == "127.0.0.1"
    ? "ws://127.0.0.1:8000/ws/number"
    : " ws://" + window.location.host + "/ws/number",
  refreshInterval = 5000, // Intervalle de rafraîchissement en ms (5 secondes par défaut)
} = {}) {
  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const refreshIntervalRef = useRef(null);

  // Default static data (only 3 items now)
  const [delaysData, setDelaysData] = useState([
    { name: "Carrier Delay", value: 35, color: "info", icon: "carrier" },
    { name: "Weather Delay", value: 10, color: "warning", icon: "weather" },
    { name: "NAS Delay", value: 25, color: "error", icon: "nas" },
  ]);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const requestData = () => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      console.log("[Metric Cancellations WS] Requesting cancellation data");
      wsRef.current.send(
        JSON.stringify({
          command: "metric_cancellations",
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
      console.log("[Metric Cancellations WS] connected. Requesting initial data");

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
        console.error("[Metric Cancellations WS] JSON parse error:", event.data);
        setError("Invalid JSON received from WebSocket.");
        setIsLoading(false);
        return;
      }

      console.log("[Metric Cancellations WS] received:", data);

      if (Array.isArray(data)) {
        // Create a map of cause to count
        const causeMap = {};
        data.forEach((item) => {
          causeMap[item.cause] = Number(item.count);
        });

        // Calculate total for percentages
        const total = Object.values(causeMap).reduce((sum, count) => sum + count, 0);

        // Update delays data with backend values (keeping static values for missing causes)
        const updatedDelays = [
          {
            name: "Carrier Delay",
            value: causeMap["A"] ? Math.round((causeMap["A"] / total) * 100) : 35,
            color: "info",
            icon: "carrier",
          },
          {
            name: "Weather Delay",
            value: causeMap["B"] ? Math.round((causeMap["B"] / total) * 100) : 10,
            color: "warning",
            icon: "weather",
          },
          {
            name: "NAS Delay",
            value: causeMap["C"] ? Math.round((causeMap["C"] / total) * 100) : 25,
            color: "error",
            icon: "nas",
          },
        ];

        setDelaysData(updatedDelays);
      }
      setIsLoading(false);

      // NE PAS fermer la connexion - gardez-la ouverte pour les mises à jour
    };

    ws.onerror = (err) => {
      console.error("[Metric Cancellations WS] error:", err);
      setError("WebSocket error.");
      setIsLoading(false);
    };

    ws.onclose = (e) => {
      console.log("[Metric Cancellations WS] closed:", e.code, e.reason);
      if (wsRef.current === ws) wsRef.current = null;

      // Clear interval when connection closes
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
        refreshIntervalRef.current = null;
      }

      // Tentative de reconnexion automatique après 3 secondes (sauf si c'est un unmount)
      if (e.code !== 1000 || e.reason !== "unmount") {
        console.log("[Metric Cancellations WS] Attempting reconnection in 3s...");
        reconnectTimeoutRef.current = setTimeout(() => {
          console.log("[Metric Cancellations WS] Reconnecting...");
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
    delaysData,
    isLoading,
    error,
  };
}