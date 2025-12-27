import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

const socket = io("http://127.0.0.1:5000", {
  autoConnect: false,
});

function GroupChat({ groupId, isAdmin }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const messagesEndRef = useRef(null);

  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const currentUserId =
    currentUser?._id ||
    currentUser?.id ||
    currentUser?.user?._id ||
    currentUser?.user?.id ||
    null;

  // AUTO SCROLL
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // LOAD CHAT + SOCKET
  useEffect(() => {
    if (!groupId) return;

    const token = localStorage.getItem("token");

    fetch(`http://127.0.0.1:5000/api/groups/${groupId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setMessages(data.group?.chat || []));

    socket.auth = { token };
    socket.connect();
    socket.emit("join-group", groupId);

    socket.on("new-message", (msg) => {
      setMessages((prev) =>
        prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]
      );
    });

    socket.on("message-deleted", (id) => {
      setMessages((prev) => prev.filter((m) => m._id !== id));
    });

    return () => {
      socket.off("new-message");
      socket.off("message-deleted");
      socket.disconnect();
    };
  }, [groupId]);

  const sendMessage = () => {
    if (!text.trim()) return;
    socket.emit("send-message", { groupId, text });
    setText("");
  };

  return (
    <div style={{ marginTop: 30 }}>
      <h3>💬 Group Chat</h3>

      <div
        style={{
          border: "1px solid #ccc",
          padding: 10,
          height: 320,
          overflowY: "auto",
          background: "#ece5dd",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {messages.map((m, index) => {
          const senderId =
            typeof m.sender === "object"
              ? m.sender?._id?.toString()
              : m.sender?.toString();

          const isMe = senderId === currentUserId;
          const canDelete = isAdmin;

          return (
            <div
              key={m._id ? m._id : `${groupId}-${index}`} // ✅ SAFE KEY
              style={{
                background: isMe ? "#dcf8c6" : "#fff",
                padding: 10,
                borderRadius: 8,
                marginBottom: 8,
                maxWidth: "70%",
                alignSelf: isMe ? "flex-end" : "flex-start",
              }}
            >
              <b>{isMe ? "You" : m.sender?.name || "Member"}</b>
              <div>{m.text}</div>

              {canDelete && (
                <button
                  style={{
                    border: "none",
                    background: "transparent",
                    color: "red",
                    fontSize: 12,
                    cursor: "pointer",
                  }}
                  onClick={() =>
                    socket.emit("delete-message", {
                      groupId,
                      messageId: m._id,
                    })
                  }
                >
                  Delete
                </button>
              )}
            </div>
          );
        })}

        <div ref={messagesEndRef} />
      </div>

      <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message..."
          style={{ flex: 1, padding: 10 }}
        />
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}

export default GroupChat;
