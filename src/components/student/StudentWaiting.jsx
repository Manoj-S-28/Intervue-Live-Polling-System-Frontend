export default function StudentWaiting() {
  return (
    <section className="container" style={{ textAlign: "center", marginTop: 80 }}>
      <div className="pill">✦ Intervue Poll</div>
      <div style={{ height: 24 }} />
      <div style={{ fontSize: 44, lineHeight: 1.1, fontWeight: 700 }}>Wait for the teacher to ask questions..</div>
      <div style={{ height: 14 }} />
      <Spinner />
    </section>
  );
}

function Spinner() {
  return (
    <div style={{
      width: 40, height: 40, borderRadius: "50%",
      border: "4px solid rgba(79,13,206,.2)",
      borderTopColor: "var(--brand-600)",
      margin: "18px auto", animation: "spin .9s linear infinite"
    }} />
  );
}
