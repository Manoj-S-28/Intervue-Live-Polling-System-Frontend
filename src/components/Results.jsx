// src/components/Results.jsx
export default function Results({ options = [], numbered = true, showRightPercent = true }) {
  const total = options.reduce((a, b) => a + (b.votes || 0), 0) || 0;

  return (
    <div className="resultsList" style={{ display: "grid", gap: 12 }}>
      {options.map((o, i) => {
        const pct = total ? Math.round((o.votes / total) * 100) : 0;
        return (
          <div key={o.id || i} className="progressRow">
            {numbered && <div className="badge">{i + 1}</div>}

            <div className="progressTrack">
              <div className="progressFill" style={{ width: `${pct}%` }}>
                <span className="progressLabel">{o.text}</span>
              </div>
            </div>

            {showRightPercent && <div className="progressPct">{pct}%</div>}
          </div>
        );
      })}
    </div>
  );
}
