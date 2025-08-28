import { useEffect, useRef, useState, useCallback } from "react";
import "./ChatDock.css";

/**
 * Props:
 *  - socket
 *  - roster: [{name}]
 *  - onSend: (text)=>void
 *  - canKick: boolean (teacher=true, student=false)
 *  - onKick?: (name)=>void
 *  - meName: string  // used to style "my" bubble + highlight me in roster
 */
export default function ChatDock({
  socket,
  roster = [],
  onSend,
  canKick = false,
  onKick,
  meName = "",
}) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("chat");
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState("");
  const streamRef = useRef(null);

  // ask server to send the latest roster (works even if only some of these events are supported)
  const refreshRoster = useCallback(() => {
    if (!socket) return;
    try {
      // if server supports ACK style
      socket.timeout(800).emit("roster:get", () => {});
    } catch { /* empty */ }
    ["roster:request", "get_roster", "room:roster", "who_is_here", "state:request"]
      .forEach((ev) => socket.emit(ev));
  }, [socket]);


  useEffect(() => {
    if (!socket) return;
    const onMsg = (m) => setMsgs((x) => [...x, m]);
    socket.on("chat:message", onMsg);
    return () => socket.off("chat:message", onMsg);
  }, [socket]);

  useEffect(() => {
    streamRef.current?.scrollTo({
      top: streamRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [msgs, open, tab]);

  // When user opens Participants, force a roster refresh
  useEffect(() => {
    if (!socket) return;
    if (open && tab === "participants") {
      refreshRoster();               // immediate
      const t = setTimeout(refreshRoster, 300); // small follow-up for servers that compute roster lazily
      return () => clearTimeout(t);
    }
  }, [open, tab, socket, refreshRoster]);

  const send = () => {
    const t = text.trim();
    if (!t) return;
    onSend?.(t);
    setText("");
  };

  const keyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <>
      {/* <button className="fab" onClick={() => setOpen(true)}>💬</button> */}
    <button className="fab" onClick={() => setOpen(o => !o)}>
  <SquareChatIcon size={26} />
</button>
      {open && (
        <section className="dock">
          <header className="dockHead">
            <nav className="tabs">
              <button
                className={`tab ${tab === "chat" ? "is-active" : ""}`}
                onClick={() => setTab("chat")}
              >
                Chat
              </button>
              <button
                className={`tab ${tab === "participants" ? "is-active" : ""}`}
                onClick={() => setTab("participants")}
              >
                Participants
              </button>
            </nav>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              {tab === "participants" && (
                <button className="closeBtn" onClick={refreshRoster} title="Refresh roster">⟳</button>
              )}
              <button className="closeBtn" onClick={() => setOpen(false)}>×</button>
            </div>
          </header>

          {/* CHAT */}
          {tab === "chat" && (
            <div className="dockBody">
              <div className="chatStream" ref={streamRef}>
                {msgs.map((m, i) => {
                  const mine = meName && m?.from === meName;
                  return (
                    <div key={i} className={`msg ${mine ? "mine" : ""}`}>
                      <div className={`msgFrom ${mine ? "meText" : ""}`}>
                        {m.from || "Anon"}
                      </div>
                      <div className="bubble">{m.text}</div>
                    </div>
                  );
                })}
              </div>

              <div className="chatInput">
                <input
                  className="chatField"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={keyDown}
                  placeholder="Type message and press Enter"
                />
                <button className="btn-send" onClick={send}>Send</button>
              </div>
            </div>
          )}

          {/* PARTICIPANTS */}
          {tab === "participants" && (
            <div className="dockBody">
              <table className="rosterTable">
                <thead>
                  <tr>
                    <th className="thName">Name</th>
                    {canKick && <th className="thAction">Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {roster.map((s) => {
                    const mine = s.name === meName;
                    return (
                      <tr key={s.name} className={mine ? "meRow" : ""}>
                        <td>
                          <span className={mine ? "mePill" : "nameCell"}>{s.name}</span>
                        </td>
                        {canKick && (
                          <td>
                            {!mine && s.name !== 'Teacher' && (
                              <button className="kickBtn" onClick={() => onKick?.(s.name)}>
                                Kick out
                              </button>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                  {(!roster || roster.length === 0) && (
                    <tr>
                      <td colSpan={canKick ? 2 : 1} style={{ opacity: 0.7, padding: "12px 0" }}>
                        No participants yet. <button className="kickBtn" onClick={refreshRoster}>Refresh</button>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </>
  );
}
function SquareChatIcon({ size = 26 }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="white"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {/* Square-ish chat box with tail at bottom-right */}
      <path d="M21 15a2 2 0 0 1-2 2H8l-5 5V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
    </svg>
  );
}
