import { useEffect, useState } from "react";

export default function TimerTag({ startedAt, timeLimit = 60 }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);
  const end = new Date(startedAt).getTime() + timeLimit * 1000;
  const left = Math.max(0, end - now);
  const totalSec = Math.ceil(left / 1000);
  const mm = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const ss = String(totalSec % 60).padStart(2, "0");

  return (
    <span className="timerTag">
      <span>⏱</span>
      <b>{mm}:{ss}</b>
    </span>
  );
}
