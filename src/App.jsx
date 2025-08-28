import { useEffect, useRef, useState } from "react";
import { createSocket } from "./socket";

// SCREENS
import NameGate from "./components/NameGate";          
import StudentName from "./components/student/StudentName";
import StudentFlow from "./components/student/StudentFlow";
import Teacher from "./components/Teacher";
import PollHistory from "./components/PollHistory";
// Chat/Participants dock
import ChatDock from "./components/ChatDock";
const API_BASE = import.meta.env.VITE_API_BASE || window.location.origin;
export default function App() {
  // simple finite states: role -> (studentName) -> room
  const [step, setStep] = useState("role");

 
  const [me, setMe] = useState({
    role: "student",
    name: sessionStorage.getItem("poll_name") || "",
  });

  // live data

  const [poll, setPoll] = useState(null);       // active poll
  const [closed, setClosed] = useState(null);   // last closed poll
  const [history, setHistory] = useState([]);   // past closed polls (most recent first)
  const [answered, setAnswered] = useState(false);
  const [kicked, setKicked] = useState(false);
  const [roster, setRoster] = useState([]);     // [{name}, ...]
  const [showHistory, setShowHistory] = useState(false);

  const rosterRef = useRef([]);
  useEffect(() => { rosterRef.current = roster; }, [roster]);

  // socket
  const socketRef = useRef(null);
  const applySnapshot = (st) => {
    if (!st) return;
    if (st.roster) {
      const norm = (st.roster || []).map(x => (typeof x === "string" ? { name: x } : x));
      setRoster(norm);
    }
    if (st.poll) { setPoll(st.poll); setClosed(null); }
    else if (st.closed) { setClosed(st.closed); setPoll(null); }
  };
  //  connect / wire socket 
  const connect = ({ role, name }) => {
    // close old if any
    if (socketRef.current) {
      try { socketRef.current.disconnect(); } catch { /* empty */ }
      socketRef.current = null;
    }

    const s = createSocket();

    s.on("connect", () => {
      console.log("[socket] connected", s.id);


      setClosed(null); 


      // s.emit("identify", { role, name });
     // Ask server to ACK with a snapshot, if supported
//  s.timeout(1200).emit("identify", { role, name }, (err, st) => {
//    if (!err) applySnapshot(st);
//  });

 s.timeout(1200).emit("identify", { role, name }, (err, st) => {
  if (!err && st?.history) {setHistory(st.history);applySnapshot(st);}
});


   if (role === "teacher") {
    // Fire once immediately
    //  ["roster:request", "get_roster", "room:roster", "state:request"].forEach(ev => s.emit(ev));
    // Also proactively ask using common event names (safe if server ignores)
   ["state:request", "roster:request", "get_roster", "room:roster", "who_is_here"]
     .forEach(ev => s.emit(ev));


     // Fallback: retry a few times until we get a non-empty roster
     let tries = 0;
     const iv = setInterval(() => {
       // stop if this socket got replaced, or we already have data, or too many tries
       if (socketRef.current !== s || ((rosterRef.current || []).length > 0) || tries++ > 6) {
         clearInterval(iv);
         return;
       }
      ["state:request", "roster:request", "get_roster", "room:roster", "who_is_here"]
       .forEach(ev => s.emit(ev));
     }, 600);
   }
    });

    // observe everything for quick debug
    s.onAny((ev, ...a) => console.log("[socket:on]", ev, a[0]));

    // server can assign a unique name like "Rahul (2)"
    s.on("name_assigned", ({ name: assigned }) => {
      if (assigned && assigned !== me.name) {
        sessionStorage.setItem("poll_name", assigned);
        setMe((m) => ({ ...m, name: assigned }));
      }
    });

    s.on("question_started", (p) => {
      setPoll(p);
      setClosed(null);
      setAnswered(false); // new question -> student can answer again
    });

    s.on("poll_updated", (p) => setPoll(p));

    s.on("poll_closed", (p) => {
      setClosed(p);
      setPoll(null);
      setHistory((h) => [p, ...h]); // prepend newest closed poll
    });

    // s.on("roster", (list) => setRoster(list || []));
    s.on("roster", (list) => {
    const norm = (list || []).map(x => (typeof x === "string" ? { name: x } : x));
    setRoster(norm);
});
    // if your server supports a full snapshot:
  s.on("state:full", (st) => {
    // if (st?.roster) setRoster(st.roster);
      if (st?.roster) {
    const norm = (st.roster || []).map(x => (typeof x === "string" ? { name: x } : x));
    setRoster(norm);
  }
    if (st?.poll) { setPoll(st.poll); setClosed(null); }
    else if (st?.closed) { setClosed(st.closed); setPoll(null); }
  });

  /* */
  

    s.on("kick", () => {
      setKicked(true);
      setPoll(null);
      setClosed(null);
    });

    s.on("error_msg", (m) => alert(m));

    socketRef.current = s;
  };

  // disconnect on unmount
  useEffect(() => {
    return () => socketRef.current?.disconnect();
  }, []);

// After we enter the room as teacher, keep retrying for a moment until we get a non-empty roster
useEffect(() => {
  if (me.role !== "teacher" || step !== "room") return;
  const s = socketRef.current;
  if (!s) return;
  let tries = 0;
  const iv = setInterval(() => {
    if (socketRef.current !== s) { clearInterval(iv); return; }
    if ((rosterRef.current ?? []).length > 0 || tries++ > 6) { // ~3–4s
      clearInterval(iv);
      return;
    }
    ["state:request", "roster:request", "get_roster"].forEach(ev => s.emit(ev));
  }, 600);
  return () => clearInterval(iv);
}, [me.role, step]);

  //  flow: pick role -> next step 
  const handleContinueFromRole = ({ role }) => {
    setMe((m) => ({ ...m, role }));
    if (role === "teacher") {
      connect({ role: "teacher", name: "Teacher" });
      setMe({ role: "teacher", name: "Teacher" });
      setStep("room");
    } else {
      setStep("studentName");
    }
  };

  const handleStudentName = (name) => {
    // raw name typed; server may suffix it to make unique
    sessionStorage.setItem("poll_name", name);
    setMe({ role: "student", name });
    connect({ role: "student", name });
    setStep("room");
  };

  //  teacher actions 
  const onStartQuestion = ({ question, options, timeLimit }) => {
    // options include {id,text,votes:0,isCorrect:boolean}
    socketRef.current?.emit("teacher:start_question", {
      question,
      options,
      timeLimit,
    });
  };

  const openHistory = () =>{ 
    setShowHistory(true);
    fetch(`${API_BASE}/api/history?limit=50`)
   .then(r => r.json())
   .then(d => Array.isArray(d.items) && setHistory(d.items))
   .catch(() => {});

  };
  const closeHistory = () => setShowHistory(false);

  //  student actions 
  const onVote = (optionId) => {
    if (!poll) return;
    socketRef.current?.emit("student:answer", {
      pollId: poll.id || poll._id,
      optionId,
    });
    setAnswered(true); // swap to results immediately; server will broadcast tallies
  };

  //  render 
  if (step === "role") {
    return (
      <Shell>
        <NameGate onContinue={handleContinueFromRole} />
      </Shell>
    );
  }

  if (step === "studentName") {
    return (
      <Shell>
        <StudentName onSubmit={handleStudentName} />
      </Shell>
    );
  }

  // step === "room"
  return (
    <Shell>
      {me.role === "teacher" ? (
        <>
          <Teacher
            poll={poll}
            closed={closed}
            onStart={onStartQuestion}
            onViewHistory={openHistory}
          />
          {Boolean(socketRef.current) && me.role === "teacher" && (
            <ChatDock
              socket={socketRef.current}
              roster={roster}
              onSend={(text) =>
                socketRef.current?.emit("chat:message", { from: "Teacher", text })
              }
              canKick={true}
              onKick={(name) =>
                socketRef.current?.emit("teacher:remove_student", { name })
              }
              meName={me.name || "Teacher"}
            />
          )}
          {showHistory && (
            <PollHistory
              items={history}
              onClose={closeHistory}
            />
          )}
        </>
      ) : (
        <>
          <StudentFlow
            name={me.name}
            poll={poll}
            closed={closed}
            answered={answered}
            kicked={kicked}
            onVote={onVote}
          />
          {Boolean(socketRef.current) && (
            <ChatDock
              socket={socketRef.current}
              roster={roster}
              onSend={(text) =>
                socketRef.current?.emit("chat:message", { from: me.name, text })
              }
              canKick={false}   
              meName={me.name}    /* right-aligned gradient bubble + roster highlight */
            />
          )}
        </>
      )}
    </Shell>
  );
}

function Shell({ children }) {
  return (
    <div className="container" style={{ maxWidth: 980, margin: "0 auto", padding: 50, paddingTop:100 }}>
      <header style={{ display: "flex", justifyContent: "center", padding: "12px 0 24px" }}>
        <h1> </h1>
      </header>
      <main>{children}</main>
      <footer style={{ marginTop: 16, textAlign: "center", opacity: 0.2, fontSize: 12 }}>
        {/* © Developed by Aditya Chakravarthy */}
      </footer>
    </div>
  );
}
