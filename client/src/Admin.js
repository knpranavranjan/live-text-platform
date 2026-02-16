import React, { useEffect, useState } from "react";
import io from "socket.io-client";

const socket = io("http://localhost:5001");

function Admin() {
  const [roomId, setRoomId] = useState(null);
  const [pending, setPending] = useState([]);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    socket.on("room_created", (id) => setRoomId(id));

    socket.on("user_requested", (user) =>
      setPending((p) => [...p, user])
    );

    socket.on("receive_message", (msg) =>
      setMessages((m) => [...m, msg])
    );

    socket.on("message_deleted", (id) =>
      setMessages((m) => m.filter(x => x.id !== id))
    );
  }, []);

  return (
    <div style={{ padding: 30 }}>
      {!roomId ? (
        <button onClick={() => socket.emit("create_room")}>
          Create Room
        </button>
      ) : (
        <>
          <h2>Room Code: {roomId}</h2>

          <h3>Pending Users</h3>
          {pending.map(u => (
            <div key={u.socketId}>
              {u.username}
              <button onClick={() =>
                socket.emit("approve_user", { roomId, socketId: u.socketId })
              }>
                Approve
              </button>
            </div>
          ))}

          <h3>Messages</h3>
          {messages.map(m => (
            <div key={m.id}>
              <b>{m.user}</b>: {m.message}
              <button onClick={() =>
                socket.emit("delete_message", { roomId, messageId: m.id })
              }>
                Delete
              </button>
              <button onClick={() =>
                socket.emit("block_user", { roomId, socketId: m.socketId })
              }>
                Block
              </button>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

export default Admin;
