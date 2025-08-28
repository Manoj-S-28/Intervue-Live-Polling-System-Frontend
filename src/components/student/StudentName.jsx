// src/components/StudentName.jsx
import { useEffect, useState } from "react";
import "./StudentName.css";

export default function StudentName({ defaultName = "", onSubmit }) {
  const [name, setName] = useState(defaultName);

  function submit() {
    const n = name.trim();
    if (!n) return;
    onSubmit?.(n);
  }

  return (
    <div className="entryWrap">
      <div className="pill">✦ Intervue Poll</div>

      <h1 className="entryTitle">
        Let’s <strong>Get Started</strong>
      </h1>
      <p className="entrySub">
        If you’re a student, you’ll be able to <b>submit your answers</b>, participate in live polls,
        and see how your responses compare with your classmates
      </p>

      <label className="entryLabel">Enter your Name</label>
      <input
        className="entryInput"
        placeholder="Your name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && submit()}
      />

      <div className="entryCta">
        <button className="btn-primary" onClick={submit}>Continue</button>
      </div>
    </div>
  );
}
