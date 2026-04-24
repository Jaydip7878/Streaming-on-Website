const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" }
});

// Track active users
const activeUsers = new Map();

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Handle viewer count request
  socket.on("request_viewer_count", () => {
    socket.emit("viewer_count", io.engine.clientsCount);
  });

  // User sets their name before chatting
  socket.on("set_username", (username) => {
    activeUsers.set(socket.id, username);
    console.log(`User ${socket.id} set name: ${username}`);
    
    // Notify all clients about updated viewer count
    io.emit("viewer_count", io.engine.clientsCount);
    io.emit("user_joined", { username, message: `${username} joined the stream` });
  });

  // Handle messages with username
  socket.on("send_message", (data) => {
    const username = activeUsers.get(socket.id) || "Anonymous";
    const messageData = {
      username,
      text: data.text || data,
      time: new Date().toLocaleTimeString(),
      id: socket.id
    };
    io.emit("receive_message", messageData);
  });

  // Periodic viewer count updates
  socket.on("ping", () => {
    socket.emit("viewer_count", io.engine.clientsCount);
  });

  socket.on("disconnect", () => {
    const username = activeUsers.get(socket.id) || "User";
    activeUsers.delete(socket.id);
    console.log("User disconnected:", socket.id);
    io.emit("viewer_count", io.engine.clientsCount);
    io.emit("user_left", { username, message: `${username} left the stream` });
  });
});

server.listen(5000, "0.0.0.0", () => {
  console.log("Server running on port 5000");
});
