import React, { useState, useEffect } from "react";
import io from "socket.io-client";

const socket = io("http://localhost:5001");

function User() {
  const [roomId, setRoomId] = useState("");
  const [username, setUsername] = useState("");

  const [status, setStatus] = useState("join"); 
  // join | waiting | approved | muted | disconnected

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  useEffect(() => {

    // Room not found
    socket.on("room_not_found", () => {
      alert("Room not found. Please check the code.");
      setStatus("join");
    });

    // Approved by admin
    socket.on("approved", (room) => {
      setStatus("approved");
      socket.emit("join_room", room);
    });

    // Receive live messages
    socket.on("receive_message", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    // If muted by admin
    socket.on("muted", () => {
      alert("You have been muted by admin.");
      setStatus("muted");
    });

    // If disconnected by admin
    socket.on("disconnect", () => {
      setStatus("disconnected");
    });

    return () => {
      socket.off("room_not_found");
      socket.off("approved");
      socket.off("receive_message");
      socket.off("muted");
      socket.off("disconnect");
    };

  }, []);

  const requestJoin = () => {
    if (!roomId || !username) {
      alert("Enter Room ID and Username");
      return;
    }

    socket.emit("request_join", { roomId, username });
    setStatus("waiting");
  };

  const sendMessage = () => {
    if (!message.trim()) return;

    socket.emit("send_message", {
      roomId,
      message,
      username
    });

    setMessage("");
  };

  // =============================
  // RENDER STATES
  // =============================

  if (status === "join") {
    return (
      <div style={{ padding: 30 }}>
        <h2>Join Room</h2>
        <input
          placeholder="Room Code"
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
        />
        <br /><br />
        <input
          placeholder="Your Name"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <br /><br />
        <button onClick={requestJoin}>Join</button>
      </div>
    );
  }

  if (status === "waiting") {
    return (
      <div style={{ padding: 30 }}>
        <h3>Waiting for admin approval...</h3>
      </div>
    );
  }

  if (status === "disconnected") {
    return (
      <div style={{ padding: 30 }}>
        <h3>You were removed from the room.</h3>
      </div>
    );
  }

  if (status === "approved" || status === "muted") {
    return (
      <div style={{ padding: 30 }}>
        <h2>Live Chat</h2>

        {status === "muted" && (
          <div style={{ color: "red", marginBottom: 10 }}>
            You are muted. You cannot send messages.
          </div>
        )}

        <div
          style={{
            border: "1px solid #ccc",
            padding: 10,
            height: 300,
            overflowY: "scroll",
            marginBottom: 10
          }}
        >
          {messages.map((m, index) => (
            <div key={index}>
              <strong>{m.user}</strong>: {m.message}
            </div>
          ))}
        </div>

        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          disabled={status === "muted"}
        />
        <button
          onClick={sendMessage}
          disabled={status === "muted"}
        >
          Send
        </button>
      </div>
    );
  }

  return null;
}

export default User;
