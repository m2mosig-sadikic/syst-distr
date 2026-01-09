import { useEffect, useMemo, useRef, useState } from "react";

export default function useAirportFlightsByMonthWS({
    url = process.env.REACT_APP_WS_URL || "ws://127.0.0.1:8000/ws/number",
    selectedAirport = "ATL",
} = {}) {
    const wsRef = useRef(null);

    // Default data for 12 months
    const [monthlyData, setMonthlyData] = useState([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const connectAndRequest = (airport) => {
        // Close existing WS first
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
            console.log("[Airport Flights WS] connected. Requesting airport:", airport);
            ws.send(
                JSON.stringify({
                    command: "airport_by_name",
                    params: { airport },
                })
            );
        };

        ws.onmessage = (event) => {
            let data;
            try {
                data = JSON.parse(event.data);
            } catch (e) {
                console.error("[Airport Flights WS] JSON parse error:", event.data);
                setError("Invalid JSON received from WebSocket.");
                setIsLoading(false);
                return;
            }

            console.log("[Airport Flights WS] received:", data);

            if (Array.isArray(data)) {
                // Create array with 12 months, default to 0
                const monthsArray = new Array(12).fill(0);

                // Fill in the data we received
                data.forEach((item) => {
                    const monthIndex = item.month - 1; // Convert 1-based to 0-based index
                    if (monthIndex >= 0 && monthIndex < 12) {
                        monthsArray[monthIndex] = Math.round(Number(item.avg_arrivals));
                    }
                });

                setMonthlyData(monthsArray);
            }
            setIsLoading(false);
        };

        ws.onerror = (err) => {
            console.error("[Airport Flights WS] error:", err);
            setError("WebSocket error.");
            setIsLoading(false);
            try {
                ws.close();
            } catch (_) { }
            if (wsRef.current === ws) wsRef.current = null;
        };

        ws.onclose = (e) => {
            console.log("[Airport Flights WS] closed:", e.code, e.reason);
            if (wsRef.current === ws) wsRef.current = null;
        };
    };

    // Connect on mount AND reconnect whenever selectedAirport changes
    useEffect(() => {
        connectAndRequest(selectedAirport);

        return () => {
            if (wsRef.current) {
                try {
                    wsRef.current.close(1000, "unmount");
                } catch (_) { }
                wsRef.current = null;
            }
        };
    }, [selectedAirport, url]);

    return {
        monthlyData,
        isLoading,
        error,
    };
}