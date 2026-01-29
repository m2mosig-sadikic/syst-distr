import { useState, useEffect, useRef } from "react";

const useFlightStats = ({ refreshInterval = 5000 } = {}) => {
  const [stats, setStats] = useState({
    total_flights: 0,
    cancelled: 0,
    delayed: 0,
  });
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef(null);
  const refreshIntervalRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);

  const requestData = () => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      console.log("[Flight Stats] Requesting global stats");
      wsRef.current.send(JSON.stringify({ command: "global_stats" }));
    }
  };

  useEffect(() => {
    const WS_URL =
      window.location.hostname == "localhost" || window.location.hostname == "127.0.0.1"
        ? "ws://127.0.0.1:8000/ws/number"
        : " ws://" + window.location.host + "/ws/number";

    const connectWebSocket = () => {
      // Clear any existing timeouts
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }

      // Clear any existing intervals
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
        refreshIntervalRef.current = null;
      }

      // Close existing connection if any
      if (wsRef.current) {
        try {
          wsRef.current.close(1000, "reconnect");
        } catch (_) { }
        wsRef.current = null;
      }

      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log("[Flight Stats] WebSocket connected");
        setIsConnected(true);

        // Première requête immédiate
        requestData();

        // Configuration d'un intervalle pour demander les données régulièrement
        refreshIntervalRef.current = setInterval(() => {
          requestData();
        }, refreshInterval);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.error) {
            console.error("[Flight Stats] WebSocket error:", data.error);
          } else {
            console.log("[Flight Stats] Received data:", data);
            setStats(data);
          }
        } catch (error) {
          console.error("[Flight Stats] Failed to parse WebSocket message:", error);
        }
      };

      ws.onerror = (error) => {
        console.error("[Flight Stats] WebSocket error:", error);
        setIsConnected(false);

        // Clear interval on error
        if (refreshIntervalRef.current) {
          clearInterval(refreshIntervalRef.current);
          refreshIntervalRef.current = null;
        }
      };

      ws.onclose = (event) => {
        console.log("[Flight Stats] WebSocket disconnected:", event.code, event.reason);
        setIsConnected(false);

        // Clear interval when connection closes
        if (refreshIntervalRef.current) {
          clearInterval(refreshIntervalRef.current);
          refreshIntervalRef.current = null;
        }

        // Only reconnect if not unmounting
        if (event.code !== 1000 || event.reason !== "unmount") {
          console.log("[Flight Stats] Attempting reconnection in 3s...");
          reconnectTimeoutRef.current = setTimeout(() => {
            console.log("[Flight Stats] Reconnecting...");
            connectWebSocket();
          }, 3000);
        }
      };
    };

    connectWebSocket();

    // Cleanup on unmount
    return () => {
      // Clear interval
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
        refreshIntervalRef.current = null;
      }

      // Clear reconnect timeout
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }

      // Close WebSocket connection
      if (wsRef.current) {
        try {
          wsRef.current.close(1000, "unmount");
        } catch (_) { }
        wsRef.current = null;
      }
    };
  }, [refreshInterval]);

  return { stats, isConnected };
};

export default useFlightStats;