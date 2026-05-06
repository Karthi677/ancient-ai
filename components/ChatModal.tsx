import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOfflineMode } from '../contexts/OfflineModeContext';
import { getOfflineChatAnswer, getSuggestedFollowUps } from '../src/lib/offlineData';

export type ScholarlyAnalysisResult = any;
export type SuggestedQuestion = { category: string; question: string; complexity?: string };

export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
  timestamp?: number;
  reactions?: { liked: boolean; copied: boolean };
  followUps?: string[];
}

interface ChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  chatHistory: ChatMessage[];
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  manuscriptAnalysis?: ScholarlyAnalysisResult | null;
  suggestedQuestions?: SuggestedQuestion[];
  onSendSuggested?: (q: string) => void;
  activeSampleId?: string; // for offline Q&A routing
}

// ─── Markdown renderer ────────────────────────────────────────────────────────

const MessageContent: React.FC<{ content: string }> = ({ content }) => {
  const render = (text: string): string => {
    return text
      // Headers
      .replace(/^### (.+)$/gm, '<h4 style="font-size:12px;font-weight:700;color:#F5A623;margin:8px 0 4px;letter-spacing:.03em">$1</h4>')
      .replace(/^## (.+)$/gm, '<h3 style="font-size:13px;font-weight:700;color:#E5A020;margin:10px 0 5px">$1</h3>')
      // Bold / italic
      .replace(/\*\*(.*?)\*\*/g, '<strong style="color:#EDE8E0;font-weight:700">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em style="color:#C8C0B0;font-style:italic">$1</em>')
      // Inline code
      .replace(/`(.*?)`/g, '<code style="background:rgba(245,166,35,0.12);color:#F5A623;padding:1px 5px;border-radius:4px;font-size:11px;font-family:monospace">$1</code>')
      // Blockquote
      .replace(/^> (.+)$/gm, '<blockquote style="border-left:2px solid rgba(245,166,35,0.4);margin:8px 0;padding:4px 10px;color:#8A8580;font-style:italic;font-size:11.5px">$1</blockquote>')
      // Numbered lists
      .replace(/^\d+\. (.+)$/gm, '<li style="margin:3px 0;padding-left:4px;color:#C8C0B0;font-size:12px">$1</li>')
      // Bullet lists
      .replace(/^- (.+)$/gm, '<li style="margin:3px 0;padding-left:4px;list-style-type:disc;color:#C8C0B0;font-size:12px">$1</li>')
      // Line breaks
      .replace(/\n\n/g, '</p><p style="margin:6px 0">')
      .replace(/\n/g, '<br/>');
  };

  return (
    <div
      className="message-content"
      style={{ fontSize: 12.5, lineHeight: 1.7, color: '#C8C0B0' }}
      dangerouslySetInnerHTML={{ __html: `<p style="margin:0">${render(content)}</p>` }}
    />
  );
};

// ─── Typing indicator ────────────────────────────────────────────────────────

const TypingIndicator = () => (
  <div style={{ display: 'flex', gap: 4, alignItems: 'center', padding: '4px 0' }}>
    {[0, 1, 2].map(i => (
      <motion.div
        key={i}
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 0.6, delay: i * 0.15, repeat: Infinity }}
        style={{ width: 6, height: 6, borderRadius: '50%', background: '#F5A623', opacity: 0.7 }}
      />
    ))}
  </div>
);

// ─── Voice input hook ────────────────────────────────────────────────────────

function useVoiceInput(onResult: (text: string) => void) {
  const [listening, setListening] = useState(false);
  const recRef = useRef<any>(null);

  const start = useCallback(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.lang = 'en-US';
    rec.continuous = false;
    rec.interimResults = false;
    rec.onresult = (e: any) => onResult(e.results[0][0].transcript);
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    rec.start();
    setListening(true);
  }, [onResult]);

  const stop = useCallback(() => {
    recRef.current?.stop();
    setListening(false);
  }, []);

  return { listening, start, stop };
}

// ─── Quick actions ────────────────────────────────────────────────────────────

const QUICK_ACTIONS = [
  { label: '📋 Catalog entry',    message: 'Can you draft a formal catalog entry for this manuscript?' },
  { label: '🔬 Conservation',     message: 'What conservation treatments do you recommend for this manuscript?' },
  { label: '🌍 Comparables',      message: 'What are the most comparable manuscripts in major world collections?' },
  { label: '📝 Publication text', message: "Write a publication-ready description of this manuscript's historical significance." },
  { label: '🗓️ Dating method',    message: 'How was the date of this manuscript determined? What evidence is used?' },
  { label: '✍️ Scribe profile',   message: 'What can you tell me about the scribe who wrote this manuscript?' },
];

const CATEGORIES = ['all', 'translation', 'dating', 'history', 'conservation', 'comparison', 'script'] as const;
type CategoryFilter = typeof CATEGORIES[number];

// ─── Main component ───────────────────────────────────────────────────────────

export const ChatModal: React.FC<ChatModalProps> = ({
  isOpen, onClose, chatHistory, onSendMessage, isLoading,
  manuscriptAnalysis, suggestedQuestions = [], onSendSuggested, activeSampleId,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [input, setInput] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [reactions, setReactions] = useState<Record<number, { liked: boolean; copied: boolean }>>({});
  const [showExportToast, setShowExportToast] = useState(false);
  const { isOffline } = useOfflineMode();

  // Offline follow-ups after last AI message
  const [offlineFollowUps, setOfflineFollowUps] = useState<string[]>([]);

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 200);
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    // Generate follow-ups for last AI message in offline mode
    if (isOffline && activeSampleId && chatHistory.length > 0) {
      const last = chatHistory[chatHistory.length - 1];
      if (last.role === 'model') {
        setOfflineFollowUps(getSuggestedFollowUps(activeSampleId));
      }
    }
  }, [chatHistory, isLoading, isOffline, activeSampleId]);

  const handleSend = (text?: string) => {
    const msg = (text ?? input).trim();
    if (!msg || isLoading) return;
    setOfflineFollowUps([]);

    if (isOffline && activeSampleId) {
      // Offline path: dispatch to Q&A bank
      const answer = getOfflineChatAnswer(activeSampleId, msg);
      if (answer && onSendSuggested) {
        onSendMessage(msg);        // add user message
        onSendSuggested(answer);   // inject AI answer
      } else {
        onSendMessage(msg);
      }
    } else {
      onSendMessage(msg);
    }
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const { listening, start: startVoice, stop: stopVoice } = useVoiceInput(
    text => { setInput(text); setTimeout(() => handleSend(text), 100); }
  );

  const toggleLike = (idx: number) =>
    setReactions(r => ({ ...r, [idx]: { ...r[idx], liked: !r[idx]?.liked } }));

  const copyMessage = (idx: number, text: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setReactions(r => ({ ...r, [idx]: { ...r[idx], copied: true } }));
    setTimeout(() => setReactions(r => ({ ...r, [idx]: { ...r[idx], copied: false } })), 2000);
  };

  const exportChat = () => {
    const lines = chatHistory.map(m =>
      `[${m.role === 'user' ? 'You' : 'Archeos'}]\n${m.parts[0]?.text ?? ''}`
    ).join('\n\n---\n\n');
    const blob = new Blob([lines], { type: 'text/plain' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'archeos-consultation.txt'; a.click();
    setShowExportToast(true);
    setTimeout(() => setShowExportToast(false), 2500);
  };

  const filteredQuestions = suggestedQuestions.filter(
    q => activeCategory === 'all' || q.category === activeCategory
  );
  const exchangeCount = Math.max(0, chatHistory.length - 1);
  const analysis = manuscriptAnalysis;

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="chat-modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={e => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          className="chat-modal-container"
          initial={{ opacity: 0, scale: 0.95, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 24 }}
          transition={{ type: 'spring', duration: 0.45 }}
        >

          {/* ── LEFT PANEL ─────────────────────────────────────────── */}
          <div className="chat-context-panel">

            {/* Archeos avatar */}
            <div className="context-header">
              <div style={{ position: 'relative' }}>
                <div className="archeos-avatar">
                  <span className="archeos-initial">A</span>
                  <span className="archeos-status-dot" style={{ background: isOffline ? '#F59E0B' : '#10B981' }} />
                </div>
              </div>
              <div>
                <h3 className="archeos-name">Archeos Scribe</h3>
                <span className="archeos-title">
                  {isOffline ? '⚡ Offline Scholar Mode' : 'AI Manuscript Scholar · Online'}
                </span>
              </div>
            </div>

            {/* Offline mode indicator */}
            {isOffline && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)',
                  borderRadius: 8, padding: '8px 12px', marginBottom: 12,
                  fontSize: 11, color: '#D97706', lineHeight: 1.5,
                }}
              >
                <strong>⚡ Offline Q&A active</strong> — Archeos answers from pre-trained scholarly data. No internet needed.
              </motion.div>
            )}

            {/* Manuscript summary */}
            {analysis && (
              <div className="manuscript-summary">
                <p style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.08em', color: '#5A5650', margin: '0 0 10px' }}>
                  Consulting on
                </p>
                {[
                  { label: 'Script',   value: analysis.script_analysis?.script_name },
                  { label: 'Language', value: analysis.script_analysis?.language },
                  { label: 'Date',     value: analysis.dating?.earliest_year && analysis.dating?.latest_year
                                              ? `${analysis.dating.earliest_year}–${analysis.dating.latest_year} CE` : undefined },
                  { label: 'Origin',   value: analysis.provenance?.region },
                  { label: 'Material', value: analysis.physical_analysis?.material },
                ].filter(r => r.value).map(row => (
                  <div key={row.label} className="summary-item">
                    <span className="summary-label">{row.label}</span>
                    <span className="summary-value">{row.value}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Suggested questions */}
            <div className="suggested-questions">
              <p style={{ fontSize: 12, fontWeight: 700, color: '#9A9590', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '.08em' }}>
                Ask Archeos
              </p>

              <div className="category-filters">
                {CATEGORIES.map(cat => (
                  <button key={cat} id={`chat-cat-${cat}`}
                    className={`cat-filter${activeCategory === cat ? ' active' : ''}`}
                    onClick={() => setActiveCategory(cat)} type="button">
                    {cat}
                  </button>
                ))}
              </div>

              <div className="questions-list">
                {filteredQuestions.length === 0 && (
                  <div style={{ padding: '10px 0', textAlign: 'center', fontSize: 12, color: '#5A5650' }}>
                    {isOffline && activeSampleId
                      ? 'Type any question below — offline Q&A active'
                      : 'Generating questions…'}
                  </div>
                )}
                <AnimatePresence>
                  {filteredQuestions.map((q, i) => (
                    <motion.button key={q.question} id={`chat-sq-${i}`}
                      className={`suggested-q`}
                      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }}
                      onClick={() => handleSend(q.question)}
                      disabled={isLoading} whileHover={{ x: 3 }} type="button">
                      <span className="q-text">{q.question}</span>
                    </motion.button>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            {/* Quick actions */}
            <div className="quick-actions">
              <p style={{ fontSize: 12, fontWeight: 700, color: '#9A9590', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '.08em' }}>
                Quick Actions
              </p>
              {QUICK_ACTIONS.map(a => (
                <button key={a.label} id={`chat-qa-${a.label.replace(/\s+/g, '-').toLowerCase()}`}
                  className="quick-action-btn"
                  onClick={() => handleSend(a.message)} disabled={isLoading} type="button">
                  {a.label}
                </button>
              ))}
            </div>
          </div>

          {/* ── RIGHT PANEL ────────────────────────────────────────── */}
          <div className="chat-main-panel">

            {/* Header */}
            <div className="chat-header">
              <div className="chat-header-info">
                <span className="chat-title">Research Consultation</span>
                <span className="chat-subtitle">{exchangeCount} exchange{exchangeCount !== 1 ? 's' : ''}</span>
              </div>
              <div className="chat-header-actions" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>

                {/* Export button */}
                {chatHistory.length > 1 && (
                  <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.94 }}
                    onClick={exportChat} type="button"
                    title="Export conversation"
                    style={{
                      background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 7, padding: '5px 10px', fontSize: 11, color: '#8A8580',
                      cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4,
                    }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 2v14M8 12l4 4 4-4M3 17v3a1 1 0 001 1h16a1 1 0 001-1v-3"/>
                    </svg>
                    Export
                  </motion.button>
                )}

                <button id="chat-close-btn" className="close-chat-btn" onClick={onClose} title="Close" type="button">×</button>
              </div>
            </div>

            {/* Messages */}
            <div className="chat-messages">

              {chatHistory.length === 0 && !isLoading && (
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="chat-welcome">
                  <div className="archeos-avatar" style={{ width: 56, height: 56, margin: '0 auto 14px' }}>
                    <span style={{ fontSize: 24, fontWeight: 700, color: '#0A0A0B' }}>A</span>
                    <span className="archeos-status-dot" style={{ background: isOffline ? '#F59E0B' : '#10B981' }} />
                  </div>
                  <p style={{ fontSize: 14, color: '#9A9590', textAlign: 'center', margin: '0 0 16px' }}>
                    Ask <strong style={{ color: '#F5A623' }}>Archeos Scribe</strong> anything about this manuscript — script, history, translation, or conservation.
                  </p>

                  {/* Conversation starters */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {(isOffline && activeSampleId ? getSuggestedFollowUps(activeSampleId) : [
                      'What is the historical significance of this manuscript?',
                      'Can you translate the most interesting passage?',
                      'How should this manuscript be conserved?',
                    ]).map(starter => (
                      <motion.button key={starter} whileHover={{ scale: 1.02, x: 3 }}
                        onClick={() => handleSend(starter)}
                        style={{
                          background: 'rgba(245,166,35,0.07)', border: '1px solid rgba(245,166,35,0.18)',
                          borderRadius: 8, padding: '8px 12px', fontSize: 12, color: '#C8B080',
                          textAlign: 'left', cursor: 'pointer',
                        }}>
                        {starter}
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}

              <AnimatePresence>
                {chatHistory.map((msg, idx) => (
                  <motion.div key={idx}
                    className={`message-row ${msg.role === 'user' ? 'user' : ''}`}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28 }}
                  >
                    {msg.role === 'model' && <div className="message-avatar assistant">A</div>}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
                      <div className={`message-bubble ${msg.role === 'user' ? 'user' : 'assistant'}`}>
                        <MessageContent content={msg.parts[0]?.text ?? ''} />
                        <span className="message-time">
                          {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      {/* Reaction row for AI messages */}
                      {msg.role === 'model' && (
                        <div style={{ display: 'flex', gap: 6, paddingLeft: 4 }}>
                          <motion.button whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }}
                            onClick={() => toggleLike(idx)} type="button"
                            style={{
                              background: reactions[idx]?.liked ? 'rgba(245,166,35,0.2)' : 'transparent',
                              border: '1px solid rgba(255,255,255,0.08)',
                              borderRadius: 5, padding: '3px 7px', fontSize: 12,
                              cursor: 'pointer', color: reactions[idx]?.liked ? '#F5A623' : '#5A5650',
                            }}>
                            👍 {reactions[idx]?.liked ? 'Liked' : 'Like'}
                          </motion.button>
                          <motion.button whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }}
                            onClick={() => copyMessage(idx, msg.parts[0]?.text ?? '')} type="button"
                            style={{
                              background: reactions[idx]?.copied ? 'rgba(16,185,129,0.15)' : 'transparent',
                              border: '1px solid rgba(255,255,255,0.08)',
                              borderRadius: 5, padding: '3px 7px', fontSize: 11,
                              cursor: 'pointer', color: reactions[idx]?.copied ? '#10B981' : '#5A5650',
                            }}>
                            {reactions[idx]?.copied ? '✓ Copied' : '📋 Copy'}
                          </motion.button>
                        </div>
                      )}
                    </div>
                    {msg.role === 'user' && <div className="message-avatar user">R</div>}
                  </motion.div>
                ))}

                {/* Typing indicator */}
                {isLoading && (
                  <motion.div key="typing" className="message-row"
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    <div className="message-avatar assistant">A</div>
                    <div className="message-bubble assistant"><TypingIndicator /></div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Offline follow-up chips */}
              <AnimatePresence>
                {isOffline && offlineFollowUps.length > 0 && !isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: '8px 0 4px' }}
                  >
                    {offlineFollowUps.map(q => (
                      <motion.button key={q} whileHover={{ scale: 1.03 }}
                        onClick={() => handleSend(q)} type="button"
                        style={{
                          background: 'rgba(245,166,35,0.08)', border: '1px solid rgba(245,166,35,0.22)',
                          borderRadius: 12, padding: '5px 10px', fontSize: 11, color: '#C8A060',
                          cursor: 'pointer', fontStyle: 'italic',
                        }}>
                        ↳ {q}
                      </motion.button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              <div ref={messagesEndRef} />
            </div>

            {/* Input bar */}
            <div className="chat-input-bar">
              {/* Voice button */}
              <motion.button type="button"
                whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.92 }}
                onClick={listening ? stopVoice : startVoice}
                title={listening ? 'Stop listening' : 'Voice input'}
                style={{
                  width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                  background: listening ? 'rgba(239,68,68,0.25)' : 'rgba(255,255,255,0.06)',
                  border: listening ? '1px solid rgba(239,68,68,0.5)' : '1px solid rgba(255,255,255,0.1)',
                  color: listening ? '#EF4444' : '#6A6560', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                {listening ? (
                  <motion.div
                    animate={{ scale: [1, 1.3, 1] }} transition={{ repeat: Infinity, duration: 0.8 }}
                    style={{ width: 10, height: 10, borderRadius: '50%', background: '#EF4444' }}
                  />
                ) : (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8"/>
                  </svg>
                )}
              </motion.button>

              <input ref={inputRef} id="chat-message-input" type="text"
                className="chat-input"
                placeholder={listening ? '🎙 Listening…' : isOffline ? 'Ask Archeos (offline mode)…' : 'Ask Archeos anything about this manuscript…'}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
              />

              <motion.button id="chat-send-btn" type="button"
                className="chat-send-btn"
                onClick={() => handleSend()}
                disabled={!input.trim() || isLoading}
                whileTap={{ scale: 0.93 }} whileHover={{ scale: 1.06 }}>
                {isLoading
                  ? <div className="send-spinner" />
                  : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <path d="M22 2L11 13M22 2L15 22 11 13 2 9l20-7z"/>
                    </svg>
                }
              </motion.button>
            </div>

            {/* Export toast */}
            <AnimatePresence>
              {showExportToast && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  style={{
                    position: 'absolute', bottom: 80, right: 16,
                    background: 'rgba(16,185,129,0.9)', borderRadius: 8,
                    padding: '8px 14px', fontSize: 12, color: '#fff', fontWeight: 600,
                    boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
                  }}>
                  ✓ Conversation exported
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};