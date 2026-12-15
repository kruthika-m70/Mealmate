/**
 * CookingChat.jsx
 * Day 5 – Module E: AI Cooking Chat Assistant & Module F: Hybrid Safety Engine
 *
 * Implements:
 * - Conversational cooking assistant interface
 * - Context-aware responses utilizing recipe and user profile constraints
 * - Quick suggested question chips
 * - Visual distinction between live AI responses and the rule-based knowledge engine
 * - Safety validation warning alerts for profile-flagged ingredients
 * - Persistent chat message history
 */
import React, { useState, useEffect, useRef } from 'react';
import { sendChatMessage, getChatHistory } from '../../services/cookingService';

const SUGGESTED_QUESTIONS = [
  'How can I make this recipe healthier?',
  'What can I use instead of butter?',
  'How long should I cook these vegetables?',
  'Can I prepare this recipe without oil?',
  'How can I increase protein in this meal?',
];

const CookingChat = ({ recipeId = null, recipeName = 'this recipe' }) => {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      message: `Hello! I am your MealMate Cooking Assistant. Ask me anything about preparing **${recipeName}**, finding healthy substitutions, reducing oil, or adjusting cooking techniques!`,
      source: 'rule_based_engine',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const chatEndRef = useRef(null);

  // Load chat history if available
  useEffect(() => {
    let isMounted = true;
    const loadHistory = async () => {
      try {
        const res = await getChatHistory(recipeId);
        if (isMounted && res.success && Array.isArray(res.data) && res.data.length > 0) {
          const formatted = res.data.map((item) => ({
            id: item.id,
            role: item.role,
            message: item.message,
            created_at: item.created_at,
            source: item.role === 'assistant' ? 'persisted' : null,
          }));
          setMessages((prev) => [prev[0], ...formatted]);
        }
      } catch (err) {
        // graceful fallback
      }
    };

    if (recipeId) {
      loadHistory();
    }

    return () => {
      isMounted = false;
    };
  }, [recipeId]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (textToSend = null) => {
    const text = (textToSend || inputText).trim();
    if (!text || loading) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      message: text,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setLoading(true);
    setError('');

    try {
      const res = await sendChatMessage({ message: text, recipe_id: recipeId });
      if (res.success && res.data) {
        const assistantMsg = {
          id: `ast-${Date.now()}`,
          role: 'assistant',
          message: res.data.message,
          source: res.data.source,
          is_safe: res.data.is_safe,
          safety_warnings: res.data.safety_warnings || [],
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } else {
        setError(res.message || 'Unable to receive an answer. Please try again.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Cooking assistant connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="assistant-section-card cooking-chat-card">
      <div className="assistant-card-header">
        <div className="card-title-group">
          <span className="card-icon">🤖</span>
          <div>
            <h3 className="assistant-card-title">AI &amp; Smart Cooking Assistant</h3>
            <p className="assistant-card-sub">
              Ask personalized questions about recipe techniques, ingredients, or healthy preparation.
            </p>
          </div>
        </div>
      </div>

      {/* Quick Suggestion Chips */}
      <div className="chat-suggestions-strip">
        <span className="suggestions-label">Try asking:</span>
        <div className="suggestions-chips-row">
          {SUGGESTED_QUESTIONS.map((q, idx) => (
            <button
              key={idx}
              type="button"
              className="suggestion-chip-btn"
              onClick={() => handleSend(q)}
              disabled={loading}
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Message History Window */}
      <div className="chat-messages-window" role="log" aria-live="polite">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`chat-bubble-row ${msg.role === 'user' ? 'user-row' : 'assistant-row'}`}
          >
            <div className={`chat-bubble ${msg.role === 'user' ? 'user-bubble' : 'assistant-bubble'}`}>
              <div className="bubble-header">
                <span className="bubble-author">
                  {msg.role === 'user' ? '👤 You' : '🥗 MealMate Assistant'}
                </span>
                {msg.source && (
                  <span className="bubble-source-tag">
                    {msg.source.includes('ai') ? '⚡ AI Powered' : '💡 Culinary Knowledge'}
                  </span>
                )}
              </div>

              {/* Message Content */}
              <div className="bubble-text" style={{ whiteSpace: 'pre-line' }}>
                {msg.message}
              </div>

              {/* Safety Warning if profile conflict detected */}
              {Array.isArray(msg.safety_warnings) && msg.safety_warnings.length > 0 && (
                <div className="bubble-safety-alert">
                  <span className="safety-alert-icon">⚠️</span>
                  <div>
                    {msg.safety_warnings.map((w, wIdx) => (
                      <p key={wIdx} className="safety-warning-text">{w}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Loading Indicator in Chat */}
        {loading && (
          <div className="chat-bubble-row assistant-row">
            <div className="chat-bubble assistant-bubble loading-bubble">
              <div className="assistant-typing-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
              <span className="typing-text">MealMate Assistant is preparing your answer...</span>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Error alert */}
      {error && (
        <div className="chat-error-bar">
          <span>⚠️ {error}</span>
        </div>
      )}

      {/* Chat Input Controls */}
      <form
        className="chat-input-form"
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
      >
        <input
          type="text"
          className="chat-text-input"
          placeholder={`Ask about ${recipeName}, substituting ingredients, cutting oil...`}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={loading}
        />
        <button
          type="submit"
          className="btn-chat-send"
          disabled={!inputText.trim() || loading}
        >
          {loading ? 'Thinking...' : 'Ask Assistant →'}
        </button>
      </form>

      <div className="chat-security-footnote">
        <span>🔒</span>
        <span>Secure &amp; allergy-checked: Recipe context and dietary preferences are safely integrated without transmitting private credentials.</span>
      </div>
    </div>
  );
};

export default CookingChat;
