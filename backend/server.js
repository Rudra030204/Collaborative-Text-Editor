const WebSocket = require("ws");

const wss = new WebSocket.Server({ port: 3000 });

wss.on("connection", (ws) => {
    console.log("✅ Client connected");

    ws.on("message", (data) => {
        console.log("📩 Received:", data.toString());

        // broadcast to all clients
        wss.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(data.toString());
            }
        });
    });

    ws.on("close", () => {
        console.log("❌ Client disconnected");
    });
});

console.log("🚀 WebSocket server running on port 3000");