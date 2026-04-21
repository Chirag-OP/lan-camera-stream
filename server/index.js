import { WebSocketServer } from "ws";
import http from "http";

const server = http.createServer();
const wss = new WebSocketServer({ server });

wss.on("connection", (ws) => {
  console.log("Client connected. Total:", wss.clients.size);
  ws.on("message", (message) => {
    wss.clients.forEach((client) => {
      if (client !== ws && client.readyState === 1) {
        client.send(message.toString());
      }
    });
  });
  ws.on("close", () => {
    console.log("Client disconnected. Total:", wss.clients.size);
  });
});

server.listen(8080, "0.0.0.0", () => {
  console.log("WS server running on port 8080");  
});