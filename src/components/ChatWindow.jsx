import { useRef, useEffect } from 'react';
import Message from './Message';
import TypingIndicator from './TypingIndicator';

export default function ChatWindow({ messages, isLoading, onQuickAction }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  if (messages.length === 0 && !isLoading) {
    return (
      <div className="chat-window">
        <div className="welcome-screen">
          <div className="welcome-icon">🧠</div>
          <h2>Welcome to NexusChat</h2>
          <p>
            AI-powered support assistant with custom NLP pipeline.
            Ask me anything about connectivity, networking, or tech support.
          </p>
          <div className="quick-actions">
            <button className="quick-action" onClick={() => onQuickAction("My internet connection is very slow, what can I do?")}>
              <div className="qa-icon">📶</div>
              <div className="qa-text">Troubleshoot slow internet</div>
            </button>
            <button className="quick-action" onClick={() => onQuickAction("What's the difference between 5G and 4G?")}>
              <div className="qa-icon">⚡</div>
              <div className="qa-text">5G vs 4G explained</div>
            </button>
            <button className="quick-action" onClick={() => onQuickAction("How do I set up an eSIM on my phone?")}>
              <div className="qa-icon">📱</div>
              <div className="qa-text">eSIM setup guide</div>
            </button>
            <button className="quick-action" onClick={() => onQuickAction("What IoT connectivity options are available?")}>
              <div className="qa-icon">🌐</div>
              <div className="qa-text">IoT connectivity options</div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-window">
      {messages.map((msg, i) => (
        <Message key={i} message={msg} />
      ))}
      {isLoading && <TypingIndicator />}
      <div ref={bottomRef} />
    </div>
  );
}
