import { useState, useEffect, useRef } from 'react';

const useCarrierStats = ({ refreshInterval = 5000 } = {}) => {
    const [punctualData, setPunctualData] = useState([]);
    const [delayedData, setDelayedData] = useState([]);
    const [cancelledData, setCancelledData] = useState([]);
    const [onTimeData, setOnTimeData] = useState([]);
    const [isConnected, setIsConnected] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const wsRefsRef = useRef([null, null, null, null]);
    const refreshIntervalsRef = useRef([null, null, null, null]);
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

        const sendRequest = (ws, request) => {
            if (ws && ws.readyState === WebSocket.OPEN) {
                const message = JSON.stringify({
                    command: "carriers",
                    params: {
                        order_by: request.order_by,
                        sort_order: request.sort_order
                    }
                });
                console.log(`[${request.label}] Sending:`, message);
                ws.send(message);
            }
        };

        const connectAndRequest = (index) => {
            const request = requests[index];

            // Close existing connection and clear interval
            if (wsRefsRef.current[index]) {
                try {
                    wsRefsRef.current[index].close(1000, "reconnect");
                } catch (_) { }
                wsRefsRef.current[index] = null;
            }
            if (refreshIntervalsRef.current[index]) {
                clearInterval(refreshIntervalsRef.current[index]);
                refreshIntervalsRef.current[index] = null;
            }

            const ws = new WebSocket(WS_URL);
            wsRefsRef.current[index] = ws;

            ws.onopen = () => {
                console.log(`[${request.label}] WebSocket connected`);
                setIsConnected(true);

                // Première requête immédiate
                sendRequest(ws, request);

                // Configuration d'un intervalle pour rafraîchir les données
                refreshIntervalsRef.current[index] = setInterval(() => {
                    sendRequest(ws, request);
                }, refreshInterval);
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

                    // Incrémente seulement lors du premier chargement
                    if (loadedCountRef.current < 4) {
                        loadedCountRef.current += 1;
                        console.log(`[${request.label}] Data loaded (${loadedCountRef.current}/4)`);

                        if (loadedCountRef.current === 4) {
                            setIsLoading(false);
                            console.log('[Carrier Stats] All data loaded successfully!');
                        }
                    }
                }

                // NE PAS fermer la connexion - la garder ouverte pour les mises à jour
            };

            ws.onerror = (error) => {
                console.error(`[${request.label}] WebSocket error:`, error);
                setIsConnected(false);

                // Clear interval on error
                if (refreshIntervalsRef.current[index]) {
                    clearInterval(refreshIntervalsRef.current[index]);
                    refreshIntervalsRef.current[index] = null;
                }
            };

            ws.onclose = (event) => {
                console.log(`[${request.label}] WebSocket closed:`, event.code, event.reason);
                if (wsRefsRef.current[index] === ws) {
                    wsRefsRef.current[index] = null;
                }

                // Clear interval when connection closes
                if (refreshIntervalsRef.current[index]) {
                    clearInterval(refreshIntervalsRef.current[index]);
                    refreshIntervalsRef.current[index] = null;
                }

                // Tentative de reconnexion automatique (sauf si c'est un unmount)
                if (event.code !== 1000 || event.reason !== "unmount") {
                    console.log(`[${request.label}] Attempting reconnection in 3s...`);
                    setTimeout(() => {
                        console.log(`[${request.label}] Reconnecting...`);
                        connectAndRequest(index);
                    }, 3000);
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
            // Clear all intervals
            refreshIntervalsRef.current.forEach((interval, index) => {
                if (interval) {
                    clearInterval(interval);
                    refreshIntervalsRef.current[index] = null;
                }
            });

            // Close all WebSocket connections
            wsRefsRef.current.forEach((ws, index) => {
                if (ws) {
                    try {
                        ws.close(1000, "unmount");
                    } catch (_) { }
                    wsRefsRef.current[index] = null;
                }
            });
        };
    }, [refreshInterval]);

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