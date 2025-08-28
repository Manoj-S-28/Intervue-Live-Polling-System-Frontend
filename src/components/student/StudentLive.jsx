import { useState } from "react";
import TimerTag from "../common/TimerTag";
import ResultsCard from "../common/ResultsCard";
import "./student-live.css";

/**
 * Props:
 *  - name
 *  - poll            active poll object
 *  - answered        boolean (once student submitted)
 *  - onVote(optionId)
 *  - isClosed        if true we only show results + wait message
 */
export default function StudentLive({ name, poll, answered, onVote, isClosed = false, questionIndex = 0 }) {
  const [choice, setChoice] = useState(null);

  const submit = () => {
    if (!poll || choice == null) return;
    onVote(choice);
  };

  const header = (
    <div className="slTop">
      <h3 className="slQTitle">
          {`Question ${questionIndex + 1}`} <TimerTag startedAt={poll?.startedAt} timeLimit={poll?.timeLimit || 60} />      
      </h3>
    </div>
  );

  // BEFORE SUBMIT (active poll)
  if (poll && !answered && !isClosed) {
    const opts = poll.options || [];
    return (
      <section className="slWrap">
        {header}

        <div className="slCard">
          <div className="slHead">{poll?.question || "Question"}</div>
          <div className="slBody">
            {opts.map((o, i) => {
              const selected = String(choice) === String(o.id);
              return (
                <button
                  type="button"
                  key={o.id}
                  className={`slOption ${selected ? "isSelected" : ""}`}
                  onClick={() => setChoice(o.id)}
                >
                  <span className="slBadge">{i + 1}</span>
                  <span className="slText">{o.text}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="slFooter">
          <button className="btn-primary" disabled={choice == null} onClick={submit}>
            Submit
          </button>
        </div>
      </section>
    );
  }

  // AFTER SUBMIT or CLOSED → Results look
  return (
    <section className="slWrap">
      {header}
      <ResultsCard poll={poll} numbered showCorrectIcons />
      <p className="slNote">Wait for the teacher to ask a new question..</p>
    </section>
  );
}




function OptionsList({ options, onVote }) {
  // selectable list like Figma: number chip + option row bordered in purple when selected
  // Simpler: click a row to submit (one-shot).
    const [selected, setSelected] = useState(null);
  return (
    <div style={{ display: "grid", gap: 12 }}>
      {options.map((o, idx) => (
        <button 
        key={o.id} onClick={()=>setSelected(o.id)}
          style={{
            display: "flex", alignItems: "center", gap: 12,
            background: "#F6F6F6", border: "1px solid #D8CFFF",
            borderRadius: 12, padding: "12px 14px", textAlign: "left"
          }}
        >
          <div className="badge">{idx + 1}</div>
          <div style={{ fontWeight: 600 }}>{o.text}</div>
        </button>
      ))}
      <div className="footerAction">
          <button className="btn-primary-lg" disabled={!selected} onClick={()=>onVote(selected)}>Submit</button>
      </div>
    </div>
  );
}
