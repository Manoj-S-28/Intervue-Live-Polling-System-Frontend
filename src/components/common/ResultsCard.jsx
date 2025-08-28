import "./results.css";

/**
 * poll: { question, options:[{id,text,votes,isCorrect?}], ... }
 */
export default function ResultsCard({ poll, numbered = true, showCorrectIcons = true }) {
  if (!poll) return null;
  const opts = poll.options || [];
  const total = opts.reduce((a, b) => a + (b.votes || 0), 0) || 0;

  return (
    <div  className="rc">
      <div className="rcHead">{poll.question || "Question"}</div>

      <div className="rcBody">
        {opts.map((o, i) => {
          const pct = total ? Math.round((o.votes / total) * 100) : 0;
          return (
            <div key={o.id || i}  className="rcRow">
  <div className="rcRowInner">
    <div className="rcTrack" style={{ "--w": `${pct}%` }}>
      {/* purple fill */}
      <div className="rcFill" style={{ width: `${pct}%` }} />

      {/* left content (already layered) */}
      <div className="rcContent clip-fill">
        {numbered && <span className="rcBadge rcBadge--inv">{i + 1}</span>}
        <span className="rcLabel rcLabel--inv">{o.text}</span>
      </div>
      <div className="rcContent clip-rest">
        {numbered && <span className="rcBadge">{i + 1}</span>}
        <span className="rcLabel">{o.text}</span>
      </div>

      {/* NEW: percent fixed at RIGHT of the whole track */}
{/* Percent fixed at right inside the track */}
<div className="rcPctWrap">
  <span className="rcPctText">{pct}%</span>
</div>
    </div>

    <div className="rcRight">
      {/* keep only ✓/✕ here */}
      {showCorrectIcons && (o.isCorrect === true || o.isCorrect === false) && (
        <span className={`rcIcon ${o.isCorrect ? "ok" : "no"}`}>
          {o.isCorrect ? "✓" : "✕"}
        </span>
      )}
    </div>
  </div>
</div>
          );
        })}
      </div>
    </div>
  );
}
