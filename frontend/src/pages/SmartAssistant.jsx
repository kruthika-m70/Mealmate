/**
 * SmartAssistant.jsx
 * MealMate Smart Nutrition Assistant – Master Conversational AI Page
 *
 * Features:
 * - Hybrid MySQL + Gemini AI conversational nutrition & meal planning assistant
 * - Rich interactive cards (Recipes, Nutrition, Comparisons, Meal Plan Preview, Grocery Preview, Progress)
 * - Persistent user-scoped chat history with Clear Conversation option
 * - Voice input (Web Speech API) & optional text-to-speech output
 * - English conversational experience
 * - Mobile-first responsive chat layout
 */
import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  sendChatMessage,
  getChatHistory,
  clearChatHistory,
  getSuggestedPrompts,
} from '../services/smartAssistantService';
import AssistantCards from '../components/assistant/AssistantCards';
import '../styles/smartAssistant.css';

const DEFAULT_LANGUAGE = 'en';
const DEFAULT_SPEECH_LANG = 'en-IN';

const formatTime = (iso) => {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
};

const renderFormattedText = (text) => {
  if (!text) return null;
  return text.split('\n').map((line, idx) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g).map((seg, i) => {
      if (seg.startsWith('**') && seg.endsWith('**')) {
        return <strong key={i}>{seg.slice(2, -2)}</strong>;
      }
      return seg;
    });
    return (
      <p key={idx} className="ast-msg-line">
        {parts}
      </p>
    );
  });
};

const SmartAssistant = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastFailedMessage, setLastFailedMessage] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speakingId, setSpeakingId] = useState(null);

  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Load suggestions & chat history on mount / auth change
  useEffect(() => {
    let active = true;

    const loadInitial = async () => {
      try {
        const sugRes = await getSuggestedPrompts();
        if (active && sugRes.success && Array.isArray(sugRes.data)) {
          setSuggestions(sugRes.data);
        }
      } catch {
        // Ignore suggestion fetch failure
      }

      if (user) {
        setHistoryLoading(true);
        try {
          const histRes = await getChatHistory();
          if (active && histRes.success && histRes.data) {
            if (histRes.data.conversation) {
              setConversationId(histRes.data.conversation.id);
            }
            if (Array.isArray(histRes.data.messages) && histRes.data.messages.length > 0) {
              setMessages(
                histRes.data.messages.map((m) => ({
                  id: m.id,
                  sender: m.sender,
                  message: m.message,
                  cards: m.metadata?.cards || {},
                  source: m.metadata?.source || null,
                  created_at: m.created_at,
                }))
              );
              setHistoryLoading(false);
              return;
            }
          }
        } catch {
          // Graceful fallback to welcome message
        } finally {
          if (active) setHistoryLoading(false);
        }
      }

      if (active) {
        setMessages([
          {
            id: 'welcome',
            sender: 'assistant',
            message: user
              ? `Welcome back, **${user.fullName || 'Friend'}**! I'm your **MealMate Smart Nutrition Assistant**.\nAsk me for personalized meal suggestions, nutrition comparisons, meal plans, grocery lists, or your daily progress summary.`
              : `Hello! I'm the **MealMate Smart Nutrition Assistant**.\nYou can ask general recipe, nutrition, and wellness questions below. **Log in** to unlock personalized allergy filtering, saved meal plans, grocery lists, and progress tracking!`,
            cards: {},
            created_at: new Date().toISOString(),
          },
        ]);
      }
    };

    loadInitial();
    return () => {
      active = false;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (ttsSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [user, ttsSupported]);

  const handleSend = async (overrideText = null) => {
    const text = (overrideText !== null ? overrideText : inputText).trim();
    if (!text || loading) return;

    setError('');
    setLastFailedMessage('');
    if (overrideText === null) setInputText('');

    const tempUserMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      message: text,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);
    setLoading(true);

    try {
      const res = await sendChatMessage({
        message: text,
        conversation_id: conversationId,
        language: DEFAULT_LANGUAGE,
      });

      if (res.success && res.data) {
        if (res.data.conversation_id) {
          setConversationId(res.data.conversation_id);
        }
        const assistantMsg = {
          id: `ast-${Date.now()}`,
          sender: 'assistant',
          message: res.data.message,
          cards: res.data.cards || {},
          source: res.data.source,
          created_at: res.data.timestamp || new Date().toISOString(),
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } else {
        throw new Error(res.message || 'Unable to generate response.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to reach MealMate Assistant. Please try again.');
      setLastFailedMessage(text);
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = async () => {
    if (!window.confirm('Clear your assistant chat history? (Your recipes, meal plans, and grocery lists will NOT be affected.)')) {
      return;
    }
    try {
      if (user) {
        await clearChatHistory(conversationId);
        setConversationId(null);
      }
      setMessages([
        {
          id: `welcome-${Date.now()}`,
          sender: 'assistant',
          message: 'Conversation cleared! How can I help you with your meals or nutrition today?',
          cards: {},
          created_at: new Date().toISOString(),
        },
      ]);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not clear chat history.');
    }
  };

  const toggleVoiceInput = () => {
    if (!speechSupported) return;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = DEFAULT_SPEECH_LANG;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => {
      setIsListening(false);
      setError('Voice recognition could not capture audio. Please type your question.');
    };
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const toggleSpeakMessage = (msg) => {
    if (!ttsSupported) return;
    if (speakingId === msg.id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const cleanText = String(msg.message || '').replace(/\*\*/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = DEFAULT_SPEECH_LANG;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(msg.id);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="smart-assistant-page">
      <div className="smart-assistant-shell">
        {/* Header */}
        <header className="smart-assistant-header">
          <div className="ast-header-title-group">
            <div className="ast-avatar-badge" aria-hidden="true">🥗</div>
            <div>
              <h1>MealMate Smart Nutrition Assistant</h1>
              <p>Your personal food, nutrition and wellness companion.</p>
            </div>
          </div>

          <div className="ast-header-controls">
            <button
              type="button"
              onClick={handleClearChat}
              className="btn-ast-clear"
              title="Clear conversation history"
            >
              🗑️ Clear Chat
            </button>
          </div>
        </header>

        {/* Guest Notice Banner */}
        {!user && (
          <div className="ast-guest-banner">
            <span>ℹ️ Guest Mode: Personalized profile, meal plans, grocery lists &amp; progress tracking are disabled.</span>
            <Link to="/login" className="ast-inline-link">Log in to personalize →</Link>
          </div>
        )}

        {/* Suggested Question Chips */}
        {suggestions.length > 0 && (
          <div className="ast-suggestions-bar" aria-label="Suggested Questions">
            {suggestions.map((chip, idx) => (
              <button
                key={idx}
                type="button"
                className="ast-chip-btn"
                onClick={() => handleSend(chip)}
                disabled={loading}
              >
                {chip}
              </button>
            ))}
          </div>
        )}

        {/* Chat Message Area */}
        <div className="ast-messages-area" role="log" aria-live="polite">
          {historyLoading && (
            <div className="ast-history-loading">Loading your conversation history...</div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`ast-msg-row ${msg.sender === 'user' ? 'ast-msg-user-row' : 'ast-msg-bot-row'}`}
            >
              <div className={`ast-msg-bubble ${msg.sender === 'user' ? 'ast-bubble-user' : 'ast-bubble-bot'}`}>
                <div className="ast-msg-content">{renderFormattedText(msg.message)}</div>

                {msg.sender === 'assistant' && msg.cards && (
                  <AssistantCards cards={msg.cards} />
                )}

                <div className="ast-msg-footer">
                  <span className="ast-msg-time">{formatTime(msg.created_at)}</span>
                  {msg.sender === 'assistant' && ttsSupported && (
                    <button
                      type="button"
                      className="ast-tts-btn"
                      onClick={() => toggleSpeakMessage(msg)}
                      title={speakingId === msg.id ? 'Stop reading' : 'Listen to response'}
                      aria-label="Listen to response"
                    >
                      {speakingId === msg.id ? '⏹️ Stop' : '🔊 Listen'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="ast-msg-row ast-msg-bot-row">
              <div className="ast-msg-bubble ast-bubble-bot ast-typing-bubble">
                <span className="ast-typing-dot" />
                <span className="ast-typing-dot" />
                <span className="ast-typing-dot" />
                <span className="ast-typing-label">Checking MealMate database...</span>
              </div>
            </div>
          )}

          {error && (
            <div className="ast-error-banner" role="alert">
              <span>⚠️ {error}</span>
              {lastFailedMessage && (
                <button
                  type="button"
                  className="ast-retry-btn"
                  onClick={() => handleSend(lastFailedMessage)}
                >
                  ↻ Retry
                </button>
              )}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Composer */}
        <form
          className="ast-input-bar"
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
        >
          {speechSupported ? (
            <button
              type="button"
              onClick={toggleVoiceInput}
              className={`btn-ast-mic ${isListening ? 'listening' : ''}`}
              title={isListening ? 'Stop voice input' : 'Speak your question'}
              aria-label={isListening ? 'Stop voice input' : 'Speak your question'}
            >
              {isListening ? '🔴' : '🎙️'}
            </button>
          ) : (
            <span className="ast-mic-unsupported" title="Voice input is not supported in this browser">
              🎙️
            </span>
          )}

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              isListening
                ? 'Listening... speak now'
                : 'Ask about recipes, nutrition, meal plans, groceries, or budget...'
            }
            maxLength={1000}
            className="ast-text-input"
            aria-label="Message MealMate Smart Nutrition Assistant"
          />

          <button
            type="submit"
            disabled={loading || !inputText.trim()}
            className="btn-ast-send"
          >
            Send ➤
          </button>
        </form>
      </div>
    </div>
  );
};

export default SmartAssistant;
