// components/PollHistory.jsx
import "./PollHistory.css";
import ResultsCard from "./common/ResultsCard";

export default function PollHistory({ items = [], onClose }) {
  return (
    <div className="ph-backdrop" role="dialog" aria-modal="true">
      <div className="ph-panel">
        <div className="ph-header">
          <h2>
            View <strong>Poll History</strong>
          </h2>
          <button className="ph-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        {items.length === 0 ? (
          <p className="ph-empty">No past polls yet.</p>
        ) : (
          <div className="ph-list">
            {items.map((p, idx) => (
              <section key={p.id || p._id || idx} className="ph-item">
                <h4 className="ph-qtitle">Question {items.length - idx}</h4>
                <ResultsCard poll={p} numbered showCorrectIcons />
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
