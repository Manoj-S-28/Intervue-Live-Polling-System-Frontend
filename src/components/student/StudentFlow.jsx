import StudentName from "./StudentName";
import StudentWaiting from "./StudentWaiting";
import StudentLive from "./StudentLive";
import StudentKicked from "./StudentKicked";

export default function StudentFlow({ name, poll, closed, answered, kicked, onVote }) {
  // Figma screens mapping:
  // - If kicked -> Kicked screen
  let currentQuestionIndex=0;
  if (kicked) return <StudentKicked />;

  // - If not yet connected to a live poll and no closed results -> Waiting screen
  if (!poll && !closed) return <StudentWaiting />;

  // - If a poll is active -> Live screen (choose + submit; then see live)
  if (poll) return <StudentLive name={name} poll={poll} answered={answered} onVote={onVote} questionIndex={currentQuestionIndex} />;

  // - If poll is closed -> Results-only version with wait message
  if (!poll && closed)
    return <StudentLive name={name} poll={closed} answered={true} onVote={()=>{}} isClosed questionIndex={currentQuestionIndex} />;

  
  // Fallback (shouldn't hit)
  return <StudentName onSubmit={()=>{}} />;
}
