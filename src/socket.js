import { io } from "socket.io-client";

const BASE =
  (import.meta.env.VITE_API_BASE ? import.meta.env.VITE_API_BASE : "http://localhost:3001") || `${location.protocol}//${location.hostname}:${location.port}`; // fallback


export function createSocket() {
  console.log("[socket] connecting to", BASE);
  const s = io(BASE, {
    transports: ["websocket"],
    path: "/socket.io",
  });

  // TEMP: see everything the client receives
  s.onAny((event, ...args) => {
    console.log("[socket:on]", event, args[0]);
  });

  return s;
}
