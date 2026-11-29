import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { askPathBridgeAI } from '../../lib/aiClient';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

const QUICK_PROMPTS = [
  'What documents do I need for government scholarships?',
  'Which opportunities fit my current profile best?',
  'How do I prepare for an AICTE software internship in 30 days?',
];

export function AIAssistantPage() {
  const { language } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text:
        language === 'hi'
          ? 'नमस्ते! मैं OPPORTIA AI हूँ। मुझसे सत्यापित छात्रवृत्तियों, पात्रता, दस्तावेज़ों या 30-दिन के रोडमैप के बारे में पूछें।'
          : 'Hello! I am OPPORTIA AI. Ask me about verified scholarships, internships, eligibility rules, required documents, or your 30-day roadmap.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendPrompt = async (promptText: string) => {
    if (!promptText.trim() || loading) return;
    setMessages((prev) => [...prev, { role: 'user', text: promptText }]);
    setInput('');
    setLoading(true);
    const res = await askPathBridgeAI({
      action: 'chat',
      prompt: promptText,
      language,
    });
    setMessages((prev) => [...prev, { role: 'assistant', text: res.reply }]);
    setLoading(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendPrompt(input);
  };

  return (
    <div className="op-card d-flex flex-column" style={{ height: 'calc(100vh - 11rem)' }}>
      <div
        className="d-flex align-items-center justify-content-between px-4 py-3"
        style={{ borderBottom: '1px solid rgba(213, 196, 174, 0.14)' }}
      >
        <div className="d-flex align-items-center gap-3">
          <div
            className="d-inline-flex align-items-center justify-content-center rounded-3"
            style={{ width: '38px', height: '38px', backgroundColor: '#F0D9B5', color: '#EC4899' }}
          >
            <i className="bi bi-chat-dots-fill fs-5" />
          </div>
          <div>
            <h1 className="op-heading fs-6 fw-bold mb-0">OPPORTIA AI Student Assistant</h1>
            <div className="small op-text-orange" style={{ fontSize: '12px' }}>
              <i className="bi bi-shield-check me-1" />
              Grounded in verified platform data · AI can make mistakes, verify official details.
            </div>
          </div>
        </div>
      </div>

      <div className="flex-grow-1 overflow-auto p-4 d-flex flex-column gap-3">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`d-flex ${m.role === 'user' ? 'justify-content-end' : 'justify-content-start'}`}
          >
            <div
              className="p-3 rounded-4 small"
              style={{
                maxWidth: '680px',
                whiteSpace: 'pre-wrap',
                backgroundColor: m.role === 'user' ? '#EC4899' : '#F0D9B5',
                color: m.role === 'user' ? '#FFFFFF' : '#121212',
              }}
            >
              {m.text}
            </div>
          </div>
        ))}
        {loading && <div className="small op-text-muted">OPPORTIA AI is checking verified records...</div>}
      </div>

      <div
        className="px-4 py-2 d-flex flex-wrap gap-2"
        style={{ borderTop: '1px solid rgba(213, 196, 174, 0.14)' }}
      >
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendPrompt(q)}
            className="btn btn-op-outline btn-sm"
            style={{ fontSize: '12px' }}
          >
            {q}
          </button>
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-3 d-flex gap-2"
        style={{ borderTop: '1px solid rgba(213, 196, 174, 0.14)' }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask in English or Hindi..."
          className="form-control op-input"
        />
        <button type="submit" disabled={loading} className="btn btn-op-primary text-nowrap">
          <i className="bi bi-send me-1" />
          Send
        </button>
      </form>
    </div>
  );
}
