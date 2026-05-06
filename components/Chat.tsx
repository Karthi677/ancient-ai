import React, { useState, useCallback, useRef } from 'react';
import { startChatSession } from '../services/geminiService';
// Compatibility shim for Chat.tsx
const DEMO_MODE = false;
async function chatWithAI(message: string, _history: any[]) {
  const session = startChatSession();
  let text = '';
  for await (const chunk of session.sendMessageStream({ message })) { text += chunk.text; }
  return { response: text };
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  parts: string;
  timestamp: Date;
}

interface ChatProps {
  context?: any;
  disabled?: boolean;
}

export const Chat: React.FC<ChatProps> = ({ context, disabled = false }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleSend = useCallback(async () => {
    if (!input.trim() || isLoading || disabled) return;
    
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      parts: input.trim(),
      timestamp: new Date(),
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await chatWithAI(input.trim(), messages);
      
      const modelMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        parts: response.response,
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, modelMessage]);
    } catch (err: any) {
      setError(err.message || 'Failed to get response');
    } finally {
      setIsLoading(false);
      scrollToBottom();
    }
  }, [input, isLoading, disabled, messages, scrollToBottom]);
  
  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }, [handleSend]);
  
  const clearChat = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  return (
    <div className="chat-container" style={styles.container}>
      <div className="chat-header" style={styles.header}>
        <h3 style={styles.title}>Archeos Scribe</h3>
        <button onClick={clearChat} style={styles.clearBtn}>Clear</button>
      </div>
      
      {DEMO_MODE && (
        <div style={styles.demoBadge}>Demo Mode</div>
      )}
      
      <div className="chat-messages" style={styles.messages}>
        {messages.length === 0 && !isLoading && (
          <div style={styles.empty}>
            Ask about the manuscript - script, dating, translation, provenance...
          </div>
        )}
        
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            style={{
              ...styles.message,
              ...(msg.role === 'user' ? styles.userMsg : styles.modelMsg)
            }}
          >
            <div style={styles.roleLabel}>
              {msg.role === 'user' ? 'You' : 'Archeos'}
            </div>
            <div style={styles.content}>{msg.parts}</div>
          </div>
        ))}
        
        {isLoading && (
          <div style={styles.modelMsg}>
            <div style={styles.roleLabel}>Archeos</div>
            <div style={styles.loading}>Analyzing...</div>
          </div>
        )}
        
        {error && (
          <div style={styles.error}>{error}</div>
        )}
        
        <div ref={messagesEndRef} />
      </div>
      
      <div style={styles.inputArea}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Ask about the manuscript..."
          disabled={disabled || isLoading}
          style={styles.input}
        />
        <button 
          onClick={handleSend}
          disabled={!input.trim() || isLoading || disabled}
          style={{
            ...styles.sendBtn,
            ...((!input.trim() || isLoading || disabled) ? styles.sendBtnDisabled : {})
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '400px',
    background: '#0A0A0B',
    borderRadius: '12px',
    border: '1px solid rgba(245, 166, 35, 0.2)',
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 16px',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
  },
  title: {
    margin: 0,
    color: '#F5A623',
    fontSize: '16px',
  },
  clearBtn: {
    background: 'transparent',
    border: '1px solid rgba(255,255,255,0.1)',
    color: '#9A9590',
    padding: '4px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '12px',
  },
  demoBadge: {
    background: 'rgba(245, 166, 35, 0.1)',
    color: '#F5A623',
    padding: '4px 12px',
    fontSize: '11px',
    textAlign: 'center',
  },
  messages: {
    flex: 1,
    overflow: 'auto',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  empty: {
    color: '#5A5650',
    textAlign: 'center',
    margin: 'auto',
    fontSize: '14px',
  },
  message: {
    padding: '10px 14px',
    borderRadius: '10px',
    maxWidth: '85%',
  },
  userMsg: {
    alignSelf: 'flex-end',
    background: 'rgba(245, 166, 35, 0.2)',
    color: '#F0EDE8',
  },
  modelMsg: {
    alignSelf: 'flex-start',
    background: 'rgba(255,255,255,0.05)',
    color: '#F0EDE8',
  },
  roleLabel: {
    fontSize: '11px',
    color: '#F5A623',
    marginBottom: '4px',
    fontWeight: 600,
  },
  content: {
    fontSize: '14px',
    lineHeight: 1.5,
    whiteSpace: 'pre-wrap',
  },
  loading: {
    color: '#9A9590',
    fontStyle: 'italic',
  },
  error: {
    background: 'rgba(226, 75, 74, 0.1)',
    color: '#E24B4A',
    padding: '10px',
    borderRadius: '8px',
    fontSize: '13px',
  },
  inputArea: {
    display: 'flex',
    gap: '8px',
    padding: '12px',
    borderTop: '1px solid rgba(255,255,255,0.05)',
  },
  input: {
    flex: 1,
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '8px',
    padding: '10px 14px',
    color: '#F0EDE8',
    fontSize: '14px',
    outline: 'none',
  },
  sendBtn: {
    background: '#F5A623',
    border: 'none',
    borderRadius: '8px',
    padding: '10px 20px',
    color: '#0A0A0B',
    fontWeight: 600,
    cursor: 'pointer',
  },
  sendBtnDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
};

export default Chat;
