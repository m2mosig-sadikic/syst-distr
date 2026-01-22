import { useEffect, useMemo, useRef, useState } from "react";

const MONTH_TO_NUMBER = {
  January: 1,
  February: 2,
  March: 3,
  April: 4,
  May: 5,
  June: 6,
  July: 7,
  August: 8,
  September: 9,
  October: 10,
  November: 11,
  December: 12,
};

export default function useTop10AirportsByMonthWS({
  url = window.location.hostname == "localhost" || window.location.hostname == "127.0.0.1"
    ? "ws://127.0.0.1:8000/ws/number"
    : " ws://" + window.location.host + "/ws/number",
  selectedMonth = "January",
  sortOrder = "desc",
  topN = 10,
  refreshInterval = 5000,
} = {}) {
  const wsRef = useRef(null);
  const refreshIntervalRef = useRef(null);
  const currentMonthRef = useRef(null); // Stocke le mois actuel pour l'intervalle

  const [airportCategories, setAirportCategories] = useState([
    "ATL",
    "DFW",
    "DEN",
    "ORD",
    "LAX",
    "CLT",
    "MCO",
    "LAS",
    "PHX",
    "MIA",
  ]);
  const [airportValues, setAirportValues] = useState([
    45000, 42000, 39000, 38000, 35000, 33000, 31000, 29000, 27000, 25000,
  ]);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const monthNumber = useMemo(() => {
    return MONTH_TO_NUMBER[selectedMonth] ?? 1;
  }, [selectedMonth]);

  const connectAndRequest = (month) => {
    // Mettre à jour la ref avec le mois actuel
    currentMonthRef.current = month;

    // Clear any existing interval first
    if (refreshIntervalRef.current) {
      clearInterval(refreshIntervalRef.current);
      refreshIntervalRef.current = null;
    }

    // Close existing WS (required when month changes)
    if (wsRef.current) {
      try {
        wsRef.current.close(1000, "reconnect");
      } catch (_) { }
      wsRef.current = null;
    }

    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => {
      setError(null);
      setIsLoading(true);
      console.log("[Top10 WS] connected. Requesting month:", month);

      // Fonction pour envoyer la requête
      const sendRequest = () => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          console.log("[Top10 WS] Requesting month:", currentMonthRef.current);
          wsRef.current.send(
            JSON.stringify({
              command: "airport",
              params: { month: currentMonthRef.current, sort_order: sortOrder },
            })
          );
        }
      };

      // Première requête immédiate
      sendRequest();

      // Configuration d'un intervalle pour rafraîchir les données du même mois
      refreshIntervalRef.current = setInterval(() => {
        sendRequest();
      }, refreshInterval);
    };

    ws.onmessage = (event) => {
      let data;
      try {
        data = JSON.parse(event.data);
      } catch (e) {
        console.error("[Top10 WS] JSON parse error:", event.data);
        setError("Invalid JSON received from WebSocket.");
        setIsLoading(false);
        return;
      }

      console.log("[Top10 WS] received data for month:", currentMonthRef.current, data);

      if (Array.isArray(data) && data.length > 0) {
        const top = data.slice(0, topN);
        const categories = top.map((item) => item.airport);
        const values = top.map((item) => Math.round(Number(item.avg_arrivals)));

        setAirportCategories(categories);
        setAirportValues(values);
      } else {
        // Si pas de données, afficher un message
        console.warn("[Top10 WS] No data received for month:", currentMonthRef.current);
        setAirportCategories([]);
        setAirportValues([]);
      }

      setIsLoading(false);
    };

    ws.onerror = (err) => {
      console.error("[Top10 WS] error:", err);
      setError("WebSocket error.");
      setIsLoading(false);

      // Clear interval on error
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
        refreshIntervalRef.current = null;
      }

      try {
        ws.close();
      } catch (_) { }
      if (wsRef.current === ws) wsRef.current = null;
    };

    ws.onclose = (e) => {
      console.log("[Top10 WS] closed:", e.code, e.reason);
      if (wsRef.current === ws) wsRef.current = null;

      // Clear interval when connection closes
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
        refreshIntervalRef.current = null;
      }
    };
  };

  // Connect on mount AND reconnect whenever selectedMonth changes
  useEffect(() => {
    connectAndRequest(monthNumber);

    return () => {
      // Clear interval on cleanup
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
        refreshIntervalRef.current = null;
      }

      // Close WebSocket connection
      if (wsRef.current) {
        try {
          wsRef.current.close(1000, "unmount");
        } catch (_) { }
        wsRef.current = null;
      }
    };
  }, [monthNumber, url, sortOrder, topN, refreshInterval]);

  return {
    airportCategories,
    airportValues,
    isLoading,
    error,
  };
}