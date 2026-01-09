import { useEffect, useRef, useState } from "react";

export default function useDayOfWeekFlightsWS({
    url = process.env.REACT_APP_WS_URL || "ws://127.0.0.1:8000/ws/number",
} = {}) {
    const wsRef = useRef(null);

    // Default data for 7 days (Mon-Sun)
    const [weeklyData, setWeeklyData] = useState([0, 0, 0, 0, 0, 0, 0]);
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
            console.log("[Day of Week WS] connected. Requesting day of week data");
            ws.send(
                JSON.stringify({
                    command: "day_of_week",
                })
            );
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

            // Close connection after receiving data
            try {
                ws.close(1000, "done");
            } catch (_) { }
        };

        ws.onerror = (err) => {
            console.error("[Day of Week WS] error:", err);
            setError("WebSocket error.");
            setIsLoading(false);
            try {
                ws.close();
            } catch (_) { }
            if (wsRef.current === ws) wsRef.current = null;
        };

        ws.onclose = (e) => {
            console.log("[Day of Week WS] closed:", e.code, e.reason);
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
        weeklyData,
        isLoading,
        error,
    };
}