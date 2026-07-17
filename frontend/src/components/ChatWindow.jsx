import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './ChatWindow.css';

export default function ChatWindow({ messages, onSendMessage, isActive }) {
  const [text, setText] = useState('');
  const chatEndRef = useRef(null);

  // Automatically scrolls the chat view downward whenever a new message turn occurs
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim() || !isActive) return;
    
    onSendMessage(text.trim());
    setText(''); // Instantly clears the text window for the next turn
  };

  const handleKeyDown = (e) => {
    // Allows sending with Enter, but holding Shift+Enter creates a clean line break
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="chat-container">
      {/* Scrollable message bubble stream */}
      <div className="chat-messages">
        {messages.length === 0 && (
          <div className="chat-empty-state">
            <p>Consultation pipeline inactive.</p>
            <span>Click "Start Consultation" above to begin streaming clinical data.</span>
          </div>
        )}
        
        {messages.map((msg, index) => (
          <div key={index} className={`msg-wrapper ${msg.sender}`}>
            <div className="msg-meta">
              <span className="msg-author">{msg.sender === 'patient' ? 'Patient' : 'ScribeAI Agent'}</span>
            </div>
            <div className="msg-bubble">
              {msg.text}
            </div>
            <span className="msg-time">{msg.time}</span>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      {/* Input submission boundary panel */}
      <form onSubmit={handleSubmit} className="chat-input-area">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={!isActive}
          placeholder={isActive ? "Describe symptoms or type update (Press Enter to transmit)..." : "Awaiting consultation startup..."}
          className="chat-input"
          rows={2}
        />
        <div className="chat-input-footer">
          <span className="input-hint">Shift + Enter for new line</span>
          <button type="submit" disabled={!isActive || !text.trim()} className="btn-send">
            Transmit Turn
          </button>
        </div>
      </form>
    </div>
  );
}