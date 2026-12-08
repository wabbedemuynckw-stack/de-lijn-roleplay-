const express = require("express");
const http = require("http");
const crypto = require("crypto");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = process.env.PORT || 3000;

app.disable("x-powered-by");
app.use(express.json({ limit: "12kb" }));
app.use(express.static("public"));
app.get("/health", (_req, res) => res.json({ ok: true, service: "de-lijn-roleplay-belgie" }));

let cityBusAssetPromise;
app.get("/assets/city-bus.glb", async (_req, res) => {
  try {
    if (!cityBusAssetPromise) {
      cityBusAssetPromise = fetch("https://vinish-models.pages.dev/buses/city-bus.glb")
        .then(async (upstream) => {
          if (!upstream.ok) throw new Error("3D-busmodel kon niet worden opgehaald (" + upstream.status + ").");
          const data = Buffer.from(await upstream.arrayBuffer());
          if (data.length < 1000 || data.length > 12 * 1024 * 1024) throw new Error("Ongeldige grootte van het 3D-busmodel.");
          return data;
        })
        .catch((error) => { cityBusAssetPromise = null; throw error; });
    }
    const asset = await cityBusAssetPromise;
    res.set("Content-Type", "model/gltf-binary");
    res.set("Cache-Control", "public, max-age=604800, immutable");
    res.set("Access-Control-Allow-Origin", "*");
    res.send(asset);
  } catch (error) {
    console.error("City bus asset:", error.message);
    res.status(502).json({ error: "Het 3D-busmodel is tijdelijk niet beschikbaar." });
  }
});


const ROLE_LABELS = {
  passenger: "Passagier",
  bus_driver: "Buschauffeur",
  tram_driver: "Trambestuurder",
  inspector: "Controleur",
  police: "Politie",
  technician: "Technieker",
  dispatcher: "Dispatcher"
};
const APPROVAL_ROLES = new Set(Object.keys(ROLE_LABELS).filter((r) => r !== "passenger"));
const players = new Map();
const applications = [];
const applicationRate = new Map();

function cleanName(value) {
  if (typeof value !== "string") return "";
  return value.trim().replace(/[<>\u0000-\u001f]/g, "").slice(0, 20);
}
function ownerAuthorized(req) {
  const expected = process.env.OWNER_CODE;
  const supplied = req.get("x-owner-code") || "";
  if (!expected || !supplied) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(supplied);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function requireOwner(req, res, next) {
  if (!process.env.OWNER_CODE) {
    return res.status(503).json({ error: "Ownerbeheer is nog niet ingesteld. Stel OWNER_CODE in bij de serverinstellingen." });
  }
  if (!ownerAuthorized(req)) return res.status(401).json({ error: "Onjuiste beheercode." });
  next();
}
function publicPlayer(p) {
  return { id: p.id, x: p.x, z: p.z, rotation: p.rotation, name: p.name, role: p.role, busType: p.busType };
}

app.post("/api/applications", (req, res) => {
  const ip = req.ip || "unknown";
  const now = Date.now();
  const recent = (applicationRate.get(ip) || []).filter((t) => now - t < 60_000);
  if (recent.length >= 3) return res.status(429).json({ error: "Je kan maximaal 3 aanvragen per minuut indienen." });
  const name = cleanName(req.body && req.body.name);
  const role = req.body && req.body.role;
  const socketId = req.body && req.body.socketId;
  if (!name || !APPROVAL_ROLES.has(role) || typeof socketId !== "string" || !players.has(socketId)) {
    return res.status(400).json({ error: "Vul een geldige naam en rol in en verbind eerst met de game." });
  }
  applicationRate.set(ip, [...recent, now]);
  const item = {
    id: crypto.randomUUID(),
    name,
    role,
    roleLabel: ROLE_LABELS[role],
    socketId,
    createdAt: new Date().toISOString(),
    status: "pending"
  };
  applications.push(item);
  io.to(socketId).emit("application:status", { status: "pending", message: "Je aanvraag is verstuurd. Je kan voorlopig als passagier spelen." });
  res.status(201).json({ ok: true, message: "Aanvraag verstuurd." });
});

app.get("/api/owner/applications", requireOwner, (_req, res) => {
  res.json({ applications: applications.slice(-100).reverse() });
});
app.post("/api/owner/applications/:id", requireOwner, (req, res) => {
  const item = applications.find((a) => a.id === req.params.id);
  if (!item) return res.status(404).json({ error: "Aanvraag niet gevonden." });
  if (item.status !== "pending") return res.status(409).json({ error: "Deze aanvraag is al behandeld." });
  const decision = req.body && req.body.decision;
  if (decision !== "approve" && decision !== "deny") return res.status(400).json({ error: "Ongeldige beslissing." });
  item.status = decision === "approve" ? "approved" : "denied";
  item.reviewedAt = new Date().toISOString();
  const player = players.get(item.socketId);
  if (player) {
    if (decision === "approve") player.role = item.role;
    io.to(item.socketId).emit("application:status", {
      status: item.status,
      message: decision === "approve" ? "Je rol is goedgekeurd: " + ROLE_LABELS[item.role] : "Je rol-aanvraag werd niet goedgekeurd.",
      role: player.role
    });
    io.emit("player:moved", publicPlayer(player));
  }
  res.json({ ok: true, status: item.status });
});

io.on("connection", (socket) => {
  const player = {
    id: socket.id,
    x: Math.random() * 8 - 4,
    z: Math.random() * 8 - 4,
    rotation: 0,
    name: "Passagier",
    role: "passenger",
    busType: "standard"
  };
  players.set(socket.id, player);
  socket.emit("world:init", Array.from(players.values()).map(publicPlayer));
  socket.broadcast.emit("player:joined", publicPlayer(player));

  socket.on("player:profile", (data) => {
    if (!data || typeof data !== "object") return;
    const name = cleanName(data.name);
    if (name) player.name = name;
    if (data.role === "passenger") player.role = "passenger";
    if (["standard", "midi", "articulated"].includes(data.busType)) player.busType = data.busType;
    io.emit("player:moved", publicPlayer(player));
  });

  socket.on("player:update", (update) => {
    if (!update || typeof update !== "object") return;
    player.x = Number.isFinite(update.x) ? Math.max(-500, Math.min(500, update.x)) : player.x;
    player.z = Number.isFinite(update.z) ? Math.max(-500, Math.min(500, update.z)) : player.z;
    player.rotation = Number.isFinite(update.rotation) ? update.rotation : player.rotation;
    io.emit("player:moved", publicPlayer(player));
  });

  socket.on("disconnect", () => {
    players.delete(socket.id);
    io.emit("player:left", socket.id);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`De Lijn Roleplay server listening on ${PORT}`);
});
