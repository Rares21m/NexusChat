import { useState, useRef } from 'react';
import VoiceButton from './VoiceButton';

export default function ChatInput({ onSend, disabled, hasApiKey }) {
  const [text, setText] = useState('');
  const textareaRef = useRef(null);

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e) => {
    setText(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
  };

  const handleVoiceResult = (transcript) => {
    setText(prev => prev + transcript);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  return (
    <div className="chat-input-area">
      {!hasApiKey && (
        <div className="no-api-key-warning">
          ⚠️ Set your OpenAI API key in Settings to start chatting
        </div>
      )}
      <div className="chat-input-wrapper">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder={hasApiKey ? "Type your message..." : "Set API key in Settings first..."}
          rows={1}
          disabled={disabled || !hasApiKey}
        />
        <div className="input-actions">
          <VoiceButton onResult={handleVoiceResult} disabled={disabled} />
          <button
            className="send-btn"
            onClick={handleSend}
            disabled={!text.trim() || disabled || !hasApiKey}
            title="Send message"
          >
            ▲
          </button>
        </div>
      </div>
    </div>
  );
}
