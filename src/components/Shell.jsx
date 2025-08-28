
// src/components/Shell.jsx
import "./Shell.css";

export default function Shell({ children }) {
  return (
    <div className="shell">
      <main className="container">{children}</main>
    </div>
  );
}
