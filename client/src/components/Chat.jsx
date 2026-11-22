import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Chat({ otherId, otherName, isApproved = true }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const socketRef = useRef(null);
  const bottom = useRef(null);

  useEffect(() => {
    if (!isApproved) return;

    // 1. Clear previous messages instantly when switching chats
    setMessages([]);

    // 2. Initialize socket connection
    socketRef.current = io(import.meta.env.VITE_API_URL);

    // 3. Join the specific chat room
    socketRef.current.emit("join", { me: user._id, other: otherId });

    // 4. Fetch past messages for this specific application thread
    api.get(`/messages/${otherId}`).then(({ data }) => setMessages(data));

    // 5. Listen for incoming messages
    socketRef.current.on("message", (m) => {
      setMessages((prev) => [...prev, m]);
    });

    // 6. Cleanup socket when switching chats or unmounting
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [otherId, user._id, isApproved]);

  useEffect(() => { 
    bottom.current?.scrollIntoView({ behavior: "smooth" }); 
  }, [messages]);

  const send = (e) => {
    e.preventDefault();
    if (!text.trim() || !isApproved) return;
    
    socketRef.current.emit("message", { sender: user._id, receiver: otherId, text });
    setText("");
  };

  if (!isApproved) {
    return (
      <div className="card" style={{ display: "flex", flexDirection: "column", height: 420, justifyContent: "center", alignItems: "center", textAlign: "center", padding: 20 }}>
        <h3 style={{ marginBottom: 10 }}>Chat with {otherName}</h3>
        <p style={{ color: "var(--muted)", fontSize: "0.95rem" }}>
          🔒 Chat is locked. Jab tak company aapki application approve nahi karti, aap chat nahi kar sakte.
        </p>
      </div>
    );
  }

  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", height: 420 }}>
      <h3 style={{ marginBottom: 10 }}>Chat with {otherName}</h3>
      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 8 }}>
        {messages.map((m) => (
          <div 
            key={m._id || Math.random()} 
            style={{ 
              alignSelf: m.sender === user._id ? "flex-end" : "flex-start", 
              background: m.sender === user._id ? "var(--accent)" : "#0b1220", 
              padding: "8px 12px", 
              borderRadius: 12, 
              maxWidth: "70%" 
            }}
          >
            {m.text}
          </div>
        ))}
        <div ref={bottom} />
      </div>
      <form onSubmit={send} style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message..." style={{ margin: 0, flex: 1 }} />
        <button className="btn">Send</button>
      </form>
    </div>
  );
}