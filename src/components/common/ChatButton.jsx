// ChatButton.jsx
export default function ChatButton({ onClick }) {
  return (
    <button className="chat-btn" onClick={onClick} type="button">
      <ChatIcon />
    </button>
  );
}

function ChatIcon({ size = 28 }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="white"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-1.9 5.4c-.9 1.1-2.2 2-3.6 2.5l-3.5 1.1-3.5-1.1c-1.4-.5-2.7-1.4-3.6-2.5a8.38 8.38 0 0 1-1.9-5.4c0-4.4 3.6-8 8-8s8 3.6 8 8Z" />
      <polyline points="8 12 11 15 16 10" />
    </svg>
  );
}
