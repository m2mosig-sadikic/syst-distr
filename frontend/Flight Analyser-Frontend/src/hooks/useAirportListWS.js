import { useEffect, useRef, useState } from "react";

export default function useAirportListWS({
    url = process.env.REACT_APP_WS_URL || "ws://127.0.0.1:8000/ws/number",
} = {}) {
    const wsRef = useRef(null);
    const [airports, setAirports] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const ws = new WebSocket(url);
        wsRef.current = ws;

        ws.onopen = () => {
            setError(null);
            setIsLoading(true);
            console.log("[Airport List WS] connected. Requesting airport list");
            ws.send(
                JSON.stringify({
                    command: "airport",
                    params: { month: 1, sort_order: "desc" },
                })
            );
        };

        ws.onmessage = (event) => {
            let data;
            try {
                data = JSON.parse(event.data);
            } catch (e) {
                console.error("[Airport List WS] JSON parse error:", event.data);
                setError("Invalid JSON received from WebSocket.");
                setIsLoading(false);
                return;
            }

            console.log("[Airport List WS] received:", data);

            if (Array.isArray(data) && data.length > 0) {
                const airportCodes = data.map((item) => item.airport);
                setAirports(airportCodes);
            }
            setIsLoading(false);

            // Close connection after receiving data
            try {
                ws.close(1000, "done");
            } catch (_) { }
        };

        ws.onerror = (err) => {
            console.error("[Airport List WS] error:", err);
            setError("WebSocket error.");
            setIsLoading(false);
            try {
                ws.close();
            } catch (_) { }
        };

        ws.onclose = (e) => {
            console.log("[Airport List WS] closed:", e.code, e.reason);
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
        airports,
        isLoading,
        error,
    };
}