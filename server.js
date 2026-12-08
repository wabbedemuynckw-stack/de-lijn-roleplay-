const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = process.env.PORT || 3000;

app.use(express.static("public"));
app.get("/health", (_req, res) => res.json({ ok: true }));

const players = new Map();
io.on("connection", (socket) => {
  players.set(socket.id, {
    id: socket.id,
    x: Math.random() * 8 - 4,
    z: Math.random() * 8 - 4,
    rotation: 0,
    name: "Speler"
  });
  socket.emit("world:init", Array.from(players.values()));
  socket.broadcast.emit("player:joined", players.get(socket.id));

  socket.on("player:update", (update) => {
    const player = players.get(socket.id);
    if (!player || !update) return;
    player.x = Number.isFinite(update.x) ? Math.max(-500, Math.min(500, update.x)) : player.x;
    player.z = Number.isFinite(update.z) ? Math.max(-500, Math.min(500, update.z)) : player.z;
    player.rotation = Number.isFinite(update.rotation) ? update.rotation : player.rotation;
    io.emit("player:moved", player);
  });

  socket.on("disconnect", () => {
    players.delete(socket.id);
    io.emit("player:left", socket.id);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`De Lijn Roleplay server listening on ${PORT}`);
});
