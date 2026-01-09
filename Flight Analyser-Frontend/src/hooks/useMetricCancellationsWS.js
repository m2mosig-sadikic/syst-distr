import { useEffect, useRef, useState } from "react";

export default function useMetricCancellationsWS({
    url = process.env.REACT_APP_WS_URL || "ws://127.0.0.1:8000/ws/number",
} = {}) {
    const wsRef = useRef(null);

    // Default static data (only 3 items now)
    const [delaysData, setDelaysData] = useState([
        { name: "Carrier Delay", value: 35, color: "info", icon: "carrier" },
        { name: "Weather Delay", value: 10, color: "warning", icon: "weather" },
        { name: "NAS Delay", value: 25, color: "error", icon: "nas" },
    ]);

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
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
            console.log("[Metric Cancellations WS] connected. Requesting cancellation data");
            ws.send(
                JSON.stringify({
                    command: "metric_cancellations",
                })
            );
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

            // Close connection after receiving data
            try {
                ws.close(1000, "done");
            } catch (_) { }
        };

        ws.onerror = (err) => {
            console.error("[Metric Cancellations WS] error:", err);
            setError("WebSocket error.");
            setIsLoading(false);
            try {
                ws.close();
            } catch (_) { }
            if (wsRef.current === ws) wsRef.current = null;
        };

        ws.onclose = (e) => {
            console.log("[Metric Cancellations WS] closed:", e.code, e.reason);
            if (wsRef.current === ws) wsRef.current = null;
        };

        return () => {
            if (wsRef.current) {
                try {
                    wsRef.current.close(1000, "unmount");
                } catch (_) { }
                wsRef.current = null;
            }
        };
    }, [url]);

    return {
        delaysData,
        isLoading,
        error,
    };
}