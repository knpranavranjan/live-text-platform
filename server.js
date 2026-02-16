const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const crypto = require("crypto");

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

const rooms = {};

io.on("connection", (socket) => {
  console.log("Connected:", socket.id);

  // ADMIN CREATES ROOM
  socket.on("create_room", () => {
    const roomId = crypto.randomBytes(3).toString("hex");

    rooms[roomId] = {
      admin: socket.id,
      pending: {},
      active: {},
      blocked: {},
      messages: []
    };

    socket.join(roomId);
    socket.emit("room_created", roomId);

    console.log("Room created:", roomId);
  });

  // USER REQUESTS JOIN
  socket.on("request_join", ({ roomId, username }) => {
    const room = rooms[roomId];
    if (!room) return;

    room.pending[socket.id] = { socketId: socket.id, username };

    io.to(room.admin).emit("user_requested", {
      socketId: socket.id,
      username
    });
  });

  // ADMIN APPROVES USER
  socket.on("approve_user", ({ roomId, socketId }) => {
    const room = rooms[roomId];
    if (!room) return;

    const user = room.pending[socketId];
    if (!user) return;

    delete room.pending[socketId];
    room.active[socketId] = user;

    io.to(socketId).emit("approved", roomId);
  });

  // USER JOINS ROOM AFTER APPROVAL
  socket.on("join_room", (roomId) => {
    socket.join(roomId);
  });

  // MESSAGE SEND
  socket.on("send_message", ({ roomId, message, username }) => {
    const room = rooms[roomId];
    if (!room || room.blocked[socket.id]) return;

    const msg = {
      id: crypto.randomBytes(4).toString("hex"),
      user: username,
      message,
      socketId: socket.id
    };

    room.messages.push(msg);
    io.to(roomId).emit("receive_message", msg);
  });

  // DELETE MESSAGE
  socket.on("delete_message", ({ roomId, messageId }) => {
    const room = rooms[roomId];
    if (!room) return;

    room.messages = room.messages.filter(m => m.id !== messageId);
    io.to(roomId).emit("message_deleted", messageId);
  });

  // BLOCK USER
  socket.on("block_user", ({ roomId, socketId }) => {
    const room = rooms[roomId];
    if (!room) return;

    room.blocked[socketId] = true;
    io.to(socketId).disconnectSockets(true);
  });
});

server.listen(5001, () =>
  console.log("Backend running on port 5001")
);






  






