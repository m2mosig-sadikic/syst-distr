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
    url = process.env.REACT_APP_WS_URL || "ws://127.0.0.1:8000/ws/number",
    selectedMonth = "January",
    sortOrder = "desc",
    topN = 10,
} = {}) {
    const wsRef = useRef(null);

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
        // Close existing WS first (your required behavior)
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

            ws.send(
                JSON.stringify({
                    command: "airport",
                    params: { month, sort_order: sortOrder },
                })
            );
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

            console.log("[Top10 WS] received:", data);

            if (Array.isArray(data) && data.length > 0) {
                const top = data.slice(0, topN);
                const categories = top.map((item) => item.airport);
                const values = top.map((item) => Math.round(Number(item.avg_arrivals)));

                setAirportCategories(categories);
                setAirportValues(values);
            }

            setIsLoading(false);

            // Optional: uncomment if you want "request -> response -> close"
            // try { ws.close(1000, "done"); } catch (_) {}
        };

        ws.onerror = (err) => {
            console.error("[Top10 WS] error:", err);
            setError("WebSocket error.");
            setIsLoading(false);
            try {
                ws.close();
            } catch (_) { }
            if (wsRef.current === ws) wsRef.current = null;
        };

        ws.onclose = (e) => {
            console.log("[Top10 WS] closed:", e.code, e.reason);
            if (wsRef.current === ws) wsRef.current = null;
        };
    };

    // Connect on mount AND reconnect whenever selectedMonth changes
    useEffect(() => {
        connectAndRequest(monthNumber);

        return () => {
            if (wsRef.current) {
                try {
                    wsRef.current.close(1000, "unmount");
                } catch (_) { }
                wsRef.current = null;
            }
        };
    }, [monthNumber, url, sortOrder, topN]);

    return {
        airportCategories,
        airportValues,
        isLoading,
        error,
    };
}
