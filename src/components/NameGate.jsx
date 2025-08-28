// src/components/NameGate.jsx
import "./NameGate.css";

export default function NameGate({ onContinue }) {
  const [role, setRole] = useState("student");

  return (
    <section className="namegate">
      <div className="pill" aria-hidden="true">✦ Intervue Poll</div>

      <h1 className="h1 title">
        Welcome to the <span className="brand-strong">Live Polling System</span>
      </h1>
      <p className="subtle subtitle">
        Please select the role that best describes you to begin using the live polling system
      </p>

      <div className="grid-roles">
        <RoleCard
          selected={role === "student"}
          title="I’m a Student"
          desc="Submit answers and view live poll results in real-time."
          onClick={() => setRole("student")}
        />
        <RoleCard
          selected={role === "teacher"}
          title="I’m a Teacher"
          desc="Post question polls and view live poll results along with Past Polls."
          onClick={() => setRole("teacher")}
        />
      </div>

      <div className="continueWrap">
        <button
          className="btn-primary continueBtn"
          onClick={() => onContinue({ role })}
        >
          Continue
        </button>
      </div>
    </section>
  );
}

import { useState } from "react";
function RoleCard({ selected, title, desc, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`roleCard ${selected ? "is-selected" : ""}`}
      aria-pressed={selected}
    >
      <div className="roleTitle">{title}</div>
      <div className="roleDesc">{desc}</div>
    </button>
  );
}
