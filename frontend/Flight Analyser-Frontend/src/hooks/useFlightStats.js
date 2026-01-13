import { useState, useEffect, useRef } from 'react';

const useFlightStats = () => {
    const [stats, setStats] = useState({
        total_flights: 0,
        cancelled: 0,
        delayed: 0
    });
    const [isConnected, setIsConnected] = useState(false);
    const wsRef = useRef(null);

    useEffect(() => {
        const WS_URL = process.env.REACT_APP_WS_URL;

        const connectWebSocket = () => {
            const ws = new WebSocket(WS_URL);
            wsRef.current = ws;

            ws.onopen = () => {
                console.log('WebSocket connected');
                setIsConnected(true);
                // Command to start receiving global stats
                ws.send(JSON.stringify({ command: 'global_stats' }));
            };

            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (data.error) {
                        console.error('WebSocket error:', data.error);
                    } else {
                        setStats(data);
                    }
                } catch (error) {
                    console.error('Failed to parse WebSocket message:', error);
                }
            };

            ws.onerror = (error) => {
                console.error('WebSocket error:', error);
                setIsConnected(false);
            };

            ws.onclose = () => {
                console.log('WebSocket disconnected');
                setIsConnected(false);
                // Attempt to reconnect after 3 seconds
                setTimeout(connectWebSocket, 3000);
            };
        };

        connectWebSocket();

        // Cleanup on unmount
        return () => {
            if (wsRef.current) {
                wsRef.current.close();
            }
        };
    }, []);

    return { stats, isConnected };
};

export default useFlightStats;