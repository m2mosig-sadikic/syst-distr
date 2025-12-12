// Replace with your WebSocket URL
const ws = new WebSocket("ws://127.0.0.1:8000/ws/number");

// When connection opens
ws.onopen = () => {
    console.log("WebSocket connected!");
    // Example: send a JSON message to the server
    ws.send(JSON.stringify({
        command: "airport",
        params: { month: 1, sort_order: "desc" }
    }));
    };

// When a message is received from server
ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    console.log("Received:", data);

};

// When connection closes
ws.onclose = () => {
    console.log("WebSocket disconnected.");
};

// When there’s an error
ws.onerror = (err) => {
    console.error("WebSocket error:", err);
};
