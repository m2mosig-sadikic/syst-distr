import { useState, useEffect, useRef } from 'react';

const useCarrierStats = () => {
    const [punctualData, setPunctualData] = useState([]);
    const [delayedData, setDelayedData] = useState([]);
    const [cancelledData, setCancelledData] = useState([]);
    const [onTimeData, setOnTimeData] = useState([]);
    const [isConnected, setIsConnected] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const wsRefsRef = useRef([null, null, null, null]);
    const loadedCountRef = useRef(0);

    useEffect(() => {
        const WS_URL = window.location.hostname == "localhost" || window.location.hostname == "127.0.0.1"
    ? "ws://127.0.0.1:8000/ws/number"
    : " ws://" + window.location.host + "/ws/number";

        loadedCountRef.current = 0;
        setIsLoading(true);

        // Define the 4 requests with better labels and logic
        const requests = [
            {
                order_by: "delayed",
                sort_order: "asc",
                setter: setPunctualData,
                label: "Most Punctual (Lowest Delay %)"
            },
            {
                order_by: "delayed",
                sort_order: "desc",
                setter: setDelayedData,
                label: "Most Delayed (Highest Delay %)"
            },
            {
                order_by: "cancelled",
                sort_order: "desc",
                setter: setCancelledData,
                label: "Highest Cancellation Rate"
            },
            {
                order_by: "cancelled",
                sort_order: "asc",
                setter: setOnTimeData,
                label: "Most Reliable (Lowest Cancellation %)"
            },
        ];

        const connectAndRequest = (index) => {
            const request = requests[index];

            // Close existing connection
            if (wsRefsRef.current[index]) {
                try {
                    wsRefsRef.current[index].close(1000, "reconnect");
                } catch (_) { }
                wsRefsRef.current[index] = null;
            }

            const ws = new WebSocket(WS_URL);
            wsRefsRef.current[index] = ws;

            ws.onopen = () => {
                console.log(`[${request.label}] WebSocket connected`);
                setIsConnected(true);

                const message = JSON.stringify({
                    command: "carriers",
                    params: {
                        order_by: request.order_by,
                        sort_order: request.sort_order
                    }
                });

                console.log(`[${request.label}] Sending:`, message);
                ws.send(message);
            };

            ws.onmessage = (event) => {
                let data;
                try {
                    data = JSON.parse(event.data);
                } catch (e) {
                    console.error(`[${request.label}] JSON parse error:`, event.data);
                    return;
                }

                console.log(`[${request.label}] Received ${data.length} records`);

                if (data.error) {
                    console.error(`[${request.label}] Error:`, data.error);
                    return;
                }

                if (Array.isArray(data) && data.length > 0) {
                    request.setter(data.slice(0, 10));
                    loadedCountRef.current += 1;

                    console.log(`[${request.label}] Data loaded (${loadedCountRef.current}/4)`);

                    if (loadedCountRef.current === 4) {
                        setIsLoading(false);
                        console.log('[Carrier Stats] All data loaded successfully!');
                    }
                }

                // Close connection after receiving response
                try {
                    ws.close(1000, "done");
                } catch (_) { }
            };

            ws.onerror = (error) => {
                console.error(`[${request.label}] WebSocket error:`, error);
                setIsConnected(false);
                try {
                    ws.close();
                } catch (_) { }
                if (wsRefsRef.current[index] === ws) {
                    wsRefsRef.current[index] = null;
                }
            };

            ws.onclose = (event) => {
                console.log(`[${request.label}] WebSocket closed:`, event.code, event.reason);
                if (wsRefsRef.current[index] === ws) {
                    wsRefsRef.current[index] = null;
                }
            };
        };

        // Stagger connections to avoid overwhelming the server
        setTimeout(() => connectAndRequest(0), 0);
        setTimeout(() => connectAndRequest(1), 100);
        setTimeout(() => connectAndRequest(2), 200);
        setTimeout(() => connectAndRequest(3), 300);

        // Cleanup on unmount
        return () => {
            wsRefsRef.current.forEach((ws, index) => {
                if (ws) {
                    try {
                        ws.close(1000, "unmount");
                    } catch (_) { }
                    wsRefsRef.current[index] = null;
                }
            });
        };
    }, []);

    return {
        punctualData,
        delayedData,
        cancelledData,
        onTimeData,
        isConnected,
        isLoading
    };
};

export default useCarrierStats;