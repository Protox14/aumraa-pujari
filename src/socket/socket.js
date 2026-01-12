// socket.js
import { io } from "socket.io-client";
import { getToken } from "../config/webStorage";
import { SOCKET_URL } from "../config/config";

export const socket = io(SOCKET_URL, {
  transports: ["websocket"],
  autoConnect: false,
});

const authenticate = () => {
  const token = getToken("auth_token");
  if (token) {
    socket.emit("authenticate", { token });
  }
};

socket.on("connect", authenticate);

export const connectSocket = () => {
  const token = getToken("auth_token");
  if (!token) return;

  socket.auth = { token };

  if (!socket.connected) {
    socket.connect();
  } else {
    authenticate();
  }
};
