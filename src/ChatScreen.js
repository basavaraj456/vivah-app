// src/ChatScreen.js
import { useState, useEffect, useRef } from "react";
import { db } from "./firebase";
import {
  collection, addDoc, query, orderBy,
  onSnapshot, serverTimestamp, doc, updateDoc, increment
} from "firebase/firestore";

// ── Helper ────────────────────────────────────────────────────────────────────
const COLORS = ["#E8A598","#A8C5DA","#B5D5C5","#D4B5E8","#F5B8C4","#AAD4E8","#C8E6C9","#F0C9A0"];
function Avatar({ name = "", size = 40 }) {
  const initials = name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() || "?";
  const color = COLORS[name.charCodeAt(0) % COLORS.length];
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: `linear-gradient(135deg, ${color}, ${color}99)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.32, fontWeight: 700, color: "#fff", flexShrink: 0 }}>
      {initials}
    </div>
  );
}

// ── Chat Room ─────────────────────────────────────────────────────────────────
export function ChatRoom({ chatId, currentUid, currentName, otherProfile, onBack }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    const q = query(
      collection(db, "chats", chatId, "messages"),
      orderBy("createdAt", "asc")
    );
    const unsub = onSnapshot(q, snap => {
      setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    });
    return () => unsub();
  }, [chatId]);

  const sendMessage = async () => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    setSending(true);
    setText("");
    try {
      await addDoc(collection(db, "chats", chatId, "messages"), {
        text: trimmed,
        senderUid: currentUid,
        senderName: currentName,
        createdAt: serverTimestamp(),
      });
      // Update chat metadata
      await updateDoc(doc(db, "chats", chatId), {
        lastMessage: trimmed,
        lastMessageAt: serverTimestamp(),
        [`unread_${otherProfile.uid}`]: increment(1),
      });
    } catch (err) { console.error(err); }
    setSending(false);
  };

  const formatTime = (ts) => {
    if (!ts) return "";
    const d = ts.toDate();
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Header */}
      <div style={{ padding: "52px 16px 12px", background: "#FDFAF6", borderBottom: "1px solid #F0EAE0", display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: "#B5451B", fontSize: 20, cursor: "pointer", padding: 0 }}>←</button>
        <Avatar name={otherProfile.name} size={40} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#1A0F0A" }}>{otherProfile.name}</div>
          <div style={{ fontSize: 12, color: "#22C55E", fontWeight: 500 }}>● Connected</div>
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "16px", background: "#F7F1EB" }}>
        {messages.length === 0 && (
          <div style={{ textAlign: "center", padding: "40px 20px" }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>👋</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#1A0F0A", marginBottom: 6 }}>Say hello to {otherProfile.name?.split(" ")[0]}!</div>
            <div style={{ fontSize: 13, color: "#8A7067" }}>This is the beginning of your conversation</div>
          </div>
        )}
        {messages.map((msg, i) => {
          const isMe = msg.senderUid === currentUid;
          const showDate = i === 0 || formatTime(messages[i-1]?.createdAt) !== formatTime(msg.createdAt);
          return (
            <div key={msg.id}>
              <div style={{ display: "flex", justifyContent: isMe ? "flex-end" : "flex-start", marginBottom: 6 }}>
                {!isMe && <Avatar name={otherProfile.name} size={28} />}
                <div style={{ maxWidth: "72%", marginLeft: isMe ? 0 : 8, marginRight: isMe ? 0 : 0 }}>
                  <div style={{
                    background: isMe ? "#B5451B" : "#fff",
                    color: isMe ? "#fff" : "#1A0F0A",
                    borderRadius: isMe ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                    padding: "10px 14px",
                    fontSize: 14,
                    lineHeight: 1.5,
                    boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
                  }}>
                    {msg.text}
                  </div>
                  <div style={{ fontSize: 10, color: "#BBA99A", marginTop: 3, textAlign: isMe ? "right" : "left" }}>
                    {formatTime(msg.createdAt)}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding: "12px 16px", background: "#FDFAF6", borderTop: "1px solid #F0EAE0", display: "flex", gap: 10, alignItems: "flex-end", flexShrink: 0 }}>
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
          placeholder="Type a message..."
          rows={1}
          style={{ flex: 1, background: "#FFF5F0", border: "1px solid #F0E8E2", borderRadius: 20, padding: "10px 16px", fontSize: 14, outline: "none", fontFamily: "inherit", color: "#1A0F0A", resize: "none", lineHeight: 1.5, maxHeight: 100 }}
        />
        <button onClick={sendMessage} disabled={!text.trim() || sending} style={{ width: 44, height: 44, borderRadius: "50%", background: text.trim() ? "#B5451B" : "#F5DDD4", border: "none", cursor: text.trim() ? "pointer" : "not-allowed", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "background 0.2s" }}>
          ➤
        </button>
      </div>
    </div>
  );
}

// ── Chat List ─────────────────────────────────────────────────────────────────
export function ChatList({ currentUid, currentProfile, matches, profiles, onOpenChat }) {
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (matches.length === 0) { setLoading(false); return; }

    // Build chat IDs for all matches
    const chatIds = matches.map(uid => {
      const ids = [currentUid, uid].sort();
      return { chatId: `${ids[0]}_${ids[1]}`, otherUid: uid };
    });

    // Listen to all chats
    const unsubs = chatIds.map(({ chatId, otherUid }) => {
      return onSnapshot(doc(db, "chats", chatId), snap => {
        const data = snap.exists() ? snap.data() : {};
        setChats(prev => {
          const filtered = prev.filter(c => c.chatId !== chatId);
          return [...filtered, { chatId, otherUid, ...data }].sort((a, b) => (b.lastMessageAt?.seconds || 0) - (a.lastMessageAt?.seconds || 0));
        });
      });
    });

    setLoading(false);
    return () => unsubs.forEach(u => u());
  }, [currentUid, matches]);

  const getProfile = (uid) => profiles.find(p => p.uid === uid);

  const clearUnread = async (chatId) => {
    try {
      await updateDoc(doc(db, "chats", chatId), { [`unread_${currentUid}`]: 0 });
    } catch (err) {}
  };

  if (loading) return <div style={{ textAlign: "center", padding: "40px 0", color: "#8A7067" }}>Loading chats...</div>;

  if (matches.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "48px 24px" }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>💬</div>
        <div style={{ fontSize: 16, fontWeight: 700, color: "#1A0F0A", marginBottom: 8 }}>No chats yet</div>
        <div style={{ fontSize: 13, color: "#8A7067", lineHeight: 1.6 }}>Accept interests or get your interests accepted to start chatting!</div>
      </div>
    );
  }

  return (
    <div style={{ padding: 16 }}>
      <div style={{ fontSize: 15, fontWeight: 700, color: "#1A0F0A", marginBottom: 14 }}>Messages ({matches.length})</div>
      {chats.map(chat => {
        const p = getProfile(chat.otherUid);
        if (!p) return null;
        const unread = chat[`unread_${currentUid}`] || 0;
        return (
          <div key={chat.chatId} onClick={() => { clearUnread(chat.chatId); onOpenChat(chat.chatId, p); }}
            style={{ background: "#fff", borderRadius: 16, padding: 14, marginBottom: 10, display: "flex", alignItems: "center", gap: 12, cursor: "pointer", border: "1px solid #F5EDE8", boxShadow: unread > 0 ? "0 2px 12px rgba(181,69,27,0.12)" : "none" }}>
            <div style={{ position: "relative" }}>
              <Avatar name={p.name} size={52} />
              <div style={{ position: "absolute", bottom: 0, right: 0, width: 12, height: 12, background: "#22C55E", borderRadius: "50%", border: "2px solid #fff" }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: unread > 0 ? 700 : 500, color: "#1A0F0A" }}>{p.name}</div>
              <div style={{ fontSize: 12, color: unread > 0 ? "#B5451B" : "#8A7067", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: unread > 0 ? 600 : 400 }}>
                {chat.lastMessage || "Say hello! 👋"}
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4, flexShrink: 0 }}>
              {chat.lastMessageAt && <div style={{ fontSize: 11, color: "#BBA99A" }}>{new Date(chat.lastMessageAt.seconds * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>}
              {unread > 0 && <div style={{ background: "#B5451B", color: "#fff", borderRadius: "50%", width: 20, height: 20, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700 }}>{unread}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}