// // src/components/Teacher.jsx
// import { useMemo, useState } from "react";
// import "./Teacher.css";
// import Results from "./Results";

// export default function Teacher({ poll, closed, onStart }) {
//   const [question, setQuestion] = useState("");
//   const [options, setOptions] = useState(["", ""]);
//   const [time, setTime] = useState(60);

//   const canStart = useMemo(() => {
//     const filled = options.map((o) => o.trim()).filter(Boolean);
//     return question.trim().length > 0 && filled.length > 0;
//   }, [question, options]);

//   const start = () => {
//     const opts = options.map((o) => o.trim()).filter(Boolean);
//     if (!canStart) return;
//     onStart({ question, options: opts, timeLimit: Number(time) || 60 });
//     // Keep inputs for next question or clear if you prefer:
//     // setQuestion(""); setOptions(["",""]);
//   };

//   // If a live poll is active → show results view
//   if (poll) {
//     return (
//       <div className="qWrap">
//         <h2 className="pageTitle">Question</h2>

//         <div className="resultsCard">
//           <div className="resultsHeader">{poll.question}</div>

//           <div className="resultsBody">
//             <Results options={poll.options} numbered showRightPercent />
//           </div>
//         </div>

//         <div className="footerAction">
//           <button className="btn-primary-lg" disabled>
//             + Ask a new question
//           </button>
//         </div>
//       </div>
//     );
//   }

//   // If last poll closed → show results + allow new question
//   if (!poll && closed) {
//     return (
//       <div className="qWrap">
//         <h2 className="pageTitle">Question</h2>

//         <div className="resultsCard">
//           <div className="resultsHeader">{closed.question}</div>
//           <div className="resultsBody">
//             <Results options={closed.options} numbered showRightPercent />
//           </div>
//         </div>

//         <div className="footerAction">
//           <button className="btn-primary-lg" onClick={() => { /* focus question input below with id */ const el=document.getElementById("q-textarea"); el?.scrollIntoView({behavior:"smooth", block:"center"}); el?.focus(); }}>
//             + Ask a new question
//           </button>
//         </div>

//         {/* Also render the new question form below if you prefer; or just scroll to it on separate page */}
//       </div>
//     );
//   }

//   // New Question form (default)
//   return (
//     <div className="qWrap">
//       <div className="pill">✦ Intervue Poll</div>
//       <h1 className="hero">Let’s <strong>Get Started</strong></h1>
//       <p className="subtle heroSub">
//         you’ll have the ability to create and manage polls, ask questions, and monitor
//         your students' responses in real-time.
//       </p>

//       <div className="qRow">
//         <label className="qLabel">Enter your question</label>
//         <div className="timeBox">
//           <select value={time} onChange={(e)=>setTime(e.target.value)}>
//             <option value={60}>60 seconds ▼</option>
//             <option value={45}>45 seconds ▼</option>
//             <option value={30}>30 seconds ▼</option>
//             <option value={15}>15 seconds ▼</option>
//           </select>
//         </div>
//       </div>

//       <textarea
//         id="q-textarea"
//         className="qTextarea"
//         placeholder="Type your question here…"
//         value={question}
//         onChange={(e)=>setQuestion(e.target.value)}
//         maxLength={100}
//       />
//       <div className="charCount">{question.length}/100</div>

//       <div className="qGrid">
//         <div>
//           <label className="qLabel">Edit Options</label>
//           <div className="optList">
//             {options.map((o, i) => (
//               <div key={i} className="optRow">
//                 <div className="chip">{i+1}</div>
//                 <input
//                   value={o}
//                   onChange={(e)=>{
//                     const c=[...options]; c[i]=e.target.value; setOptions(c);
//                   }}
//                   placeholder="Option text"
//                 />
//               </div>
//             ))}
//           </div>

//           <button className="addLink" onClick={()=>setOptions([...options, ""])}>+ Add More option</button>
//         </div>

//         <div>
//           <label className="qLabel">Is it Correct?</label>
//           {/* Decorative radios to match Figma (not required for Phase 1 logic) */}
//           {options.map((_, i)=>(
//             <div key={i} className="correctRow">
//               <span className="mutedLabel">Option {i+1}</span>
//               <label><input type="radio" name={`c${i}`} defaultChecked/> Yes</label>
//               <label><input type="radio" name={`c${i}`} /> No</label>
//             </div>
//           ))}
//         </div>
//       </div>

//       <div className="footerAction">
//         <button className="btn-primary-lg" onClick={start} disabled={!canStart}>Ask Question</button>
//       </div>
//     </div>
//   );
// }
/* ********************************************************************************************** */
// import { useMemo, useState, useEffect } from "react";
import { Fragment, useMemo, useState, useEffect } from "react";
import TimerTag from "./common/TimerTag";
import ResultsCard from "./common/ResultsCard";
import "./Teacher.css"; // keep your CSS import

export default function Teacher({ poll, closed, onStart, onViewHistory }) {
  // ----- New Question state -----
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
//   const [correctIndex, setCorrectIndex] = useState(0);
  const [correctSet, setCorrectSet] = useState(new Set());
  const [time, setTime] = useState(60);
  const [starting, setStarting] = useState(false);

  

  // when a poll is closed, we can show the form inline under results
  const [showForm, setShowForm] = useState(false);

useEffect(() => {
    if (poll || closed) setShowForm(false);
  }, [poll, closed]);

  const canStart = useMemo(() => {
    const filled = options.map((o) => o.trim()).filter(Boolean);
    return !starting && question.trim() && filled.length > 0 && !poll;
  }, [question, options, starting, poll]);

const start = () => {
    if (!canStart) return;
    setStarting(true);
    setShowForm(false);               // <— ensure it’s collapsed
   const raw = options
     .map((text, i) => ({ i, text: text.trim() }))
     .filter(o => o.text);
   const opts = raw.map((o, idx) => ({
     id: String(idx + 1),
     text: o.text,
     votes: 0,
     isCorrect: correctSet.has(o.i),
   }));
   onStart({
     question: question.trim(),
     options: opts,
     timeLimit: Number(time) || 60
   });
    setTimeout(() => setStarting(false), 1200);
  };

  // ===== ACTIVE POLL (results) =====
  if (poll) {
    return (
      <div className="qWrap">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18}}>
          <h2 className="pageTitle" style={{ display: "flex", gap: 12, alignItems: "center" }}>
            Question <TimerTag startedAt={poll.startedAt} timeLimit={poll.timeLimit} />
          </h2>
         <button className="btn-primary" onClick={onViewHistory}><EyeIcon size={18} style={{ marginRight: 6 }} /> View Poll history</button>
        </div>

        <ResultsCard poll={poll} numbered showCorrectIcons />

        <div className="footerAction">
          <button className="btn-primary-lg" disabled>+ Ask a new question</button>
        </div>
      </div>
    );
  }

  // ===== CLOSED POLL (results + inline form toggle) =====
  if (!poll && closed) {
    return (
      <div className="qWrap">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom:18 }}>
          <h2 className="pageTitle">Question</h2>
          <button className="btn-primary" onClick={onViewHistory}><EyeIcon size={20} style={{ marginRight: 6 }} /> View Poll history</button>
        </div>

        <ResultsCard poll={closed} numbered showCorrectIcons />

        {!showForm ? (
  <div className="footerAction">
    <button className="btn-primary-lg" onClick={() => setShowForm(true)}>
      + Ask a new question
    </button>
  </div>
) : (
  <NewQuestionForm 
             question={question} setQuestion={setQuestion}
            options={options} setOptions={setOptions}
            correctSet={correctSet} setCorrectSet={setCorrectSet}
            time={time} setTime={setTime}
            canStart={canStart} starting={starting} start={start}
          />
        )}
      </div>
    );
  }

  // ===== NO POLL YET → FORM =====
  return (
    <div className="qWrap">
      <div className="pill">✦ Intervue Poll</div>
      <h1 className="hero">Let’s <strong>Get Started</strong></h1>
      <p className="subtle heroSub">
        you’ll have the ability to create and manage polls, ask questions, and monitor your students' responses in real-time.
      </p>

      <NewQuestionForm
        question={question} setQuestion={setQuestion}
        options={options} setOptions={setOptions}
        correctSet={correctSet} setCorrectSet={setCorrectSet}
        time={time} setTime={setTime}
        canStart={canStart} starting={starting} start={start}
      />
    </div>
  );
}

// small helper component for the eye icon
function EyeIcon({ size = 18 }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="white"
      stroke="var(--brand-500)"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      // marginBottom="122px"
      // paddingBottom="122px"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}


/* --- Extracted, uses your Teacher.css classnames --- */
function NewQuestionForm({
  question, setQuestion,
  options, setOptions,
  correctSet, setCorrectSet,
  time, setTime,
  canStart, starting, start
}) {
  return (
    <>
      <div className="qRow">
        <label className="qLabel">Enter your question</label>
        <div className="timeBox">
          <select value={time} onChange={(e) => setTime(Number(e.target.value))}>
            <option value={60}>60 seconds ▼</option>
            <option value={45}>45 seconds ▼</option>
            <option value={30}>30 seconds ▼</option>
            <option value={15}>15 seconds ▼</option>
          </select>
        </div>
      </div>

      <textarea
        id="q-textarea"
        className="qTextarea"
        placeholder="Type your question here…"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
       maxLength={100}
     />
     <div className="charCount">{question.length}/100</div>
     {/* Unified grid: header row + one grid row per option ensures perfect alignment */}
     <div className="qGrid">
       <div><label className="qLabel">Edit Options</label></div>
       <div><label className="qLabel">Is it Correct?</label></div>

{options.map((o, i) => {
  const yes = correctSet.has(i);
  return (
    <Fragment key={`row-${i}`}>
      <div className="optRow">
        <div className="chip">{i + 1}</div>
        <input
          value={o}
          onChange={(e) => {
            const c = [...options];
            c[i] = e.target.value;
            setOptions(c);
          }}
          placeholder="Option text"
        />
      </div>

      <div className="correctRow">
        <span className="mutedLabel">Option {i + 1}</span>
        <label className="yn">
          <input
            type="radio"
            name={`correct-${i}`}   // independent per row
            checked={yes}
            onChange={() => {
              const s = new Set(correctSet);
              s.add(i);
              setCorrectSet(s);
            }}
          /> Yes
        </label>
        <label className="yn">
          <input
            type="radio"
            name={`correct-${i}`}
            checked={!yes}
            onChange={() => {
              const s = new Set(correctSet);
              s.delete(i);
              setCorrectSet(s);
            }}
          /> No
        </label>
      </div>
    </Fragment>
  );
})}


       {/* full‑width add button under the left column */}
       <div>
         <button className="addLink" onClick={() => setOptions([...options, ""])}>+ Add More option</button>
       </div>
       <div /> {/* spacer to keep grid balance */}
     </div>
     <div className="footerAction">
       <button className="btn-primary-lg" onClick={start} disabled={!canStart}>
         {starting ? "Starting…" : "Ask Question"}
       </button>
     </div>
   </>
  );
}
