import { useState } from "react";
import TimerTag from "../common/TimerTag";
import ResultsCard from "../common/ResultsCard";

/**
 * Props you pass from App:
 * - name: student's name (for chat)
 * - poll: active poll (or null)
 * - closed: last closed poll (or null)
 * - answered: whether THIS student has submitted to the current poll
 * - onVote(optionId): emit student answer
 */
export default function Student({ name, poll, closed, answered, onVote }) {
  const [selected, setSelected] = useState(null);

  // 1) Active poll — pre-submit view
  if (poll && !answered) {
    return (
      <section className="container" style={{ maxWidth: 760, marginTop: 32 }}>
        <h2 className="h2" style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span>Question 1</span>
          <TimerTag startedAt={poll.startedAt} timeLimit={poll.timeLimit} />
        </h2>

        <div className="pollCard">
          <div className="pollHeaderStrip">{poll?.question}</div>
          <div className="pollBody">
            {(poll?.options || []).map((o, idx) => (
              <button
                key={o.id || idx}
                className={`selectRow ${String(selected) === String(o.id) ? "is-selected" : ""}`}
                onClick={() => setSelected(o.id)}
              >
                <div className="badge">{idx + 1}</div>
                <div className="selectLabel">{o.text}</div>
              </button>
            ))}
          </div>

        </div>

        <div className="footerAction">
          <button className="btn-primary-lg" disabled={!selected} onClick={() => onVote(selected)}>
            Submit
          </button>
        </div>
      </section>
    );
  }

  // 2) After submit OR teacher closed → show results + wait message
  const post = poll || closed;
  if (post) {
    return (
      <section className="container" style={{ maxWidth: 760, marginTop: 32 }}>
        <h2 className="h2" style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span>Question 1</span>
          {post?.startedAt && <TimerTag startedAt={post.startedAt} timeLimit={post.timeLimit} />}
        </h2>

        {/* highlight the selected id if we still have it in state */}
        <ResultsCard poll={post} numbered highlightId={selected} showCorrectIcons />

        <p style={{ textAlign: "center", marginTop: 18, fontWeight: 600 }}>
          Wait for the teacher to ask a new question..
        </p>
      </section>
    );
  }

  // 3) Nothing active/closed yet — fallback text (you already have a Waiting screen elsewhere)
  return (
    <section className="container" style={{ textAlign: "center", marginTop: 80 }}>
      <div className="pill">✦ Intervue Poll</div>
      <h2 className="h2" style={{ marginTop: 12 }}>Wait for the teacher to ask questions..</h2>
    </section>
  );
}


//dummy
