import { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import ChatInput from './components/ChatInput';
import SettingsPanel from './components/SettingsPanel';
import { sendMessage, checkHealth } from './utils/api';
import {
  getApiKey, getTheme, setTheme,
  getConversations, saveConversations,
  getActiveConversationId, setActiveConversationId,
  clearAllData
} from './utils/storage';
import './index.css';

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

export default function App() {
  const [conversations, setConversations] = useState(getConversations());
  const [activeId, setActiveId] = useState(getActiveConversationId());
  const [isLoading, setIsLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [apiKey, setApiKeyState] = useState(getApiKey());
  const [theme, setThemeState] = useState(getTheme());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [serverStatus, setServerStatus] = useState(null);

  useEffect(() => {
    setTheme(theme);
  }, [theme]);

  useEffect(() => {
    checkHealth().then(setServerStatus);
    const interval = setInterval(() => checkHealth().then(setServerStatus), 30000);
    return () => clearInterval(interval);
  }, []);

  const activeConversation = conversations.find(c => c.id === activeId);
  const messages = activeConversation?.messages || [];

  const updateConversations = useCallback((updater) => {
    setConversations(prev => {
      const updated = typeof updater === 'function' ? updater(prev) : updater;
      saveConversations(updated);
      return updated;
    });
  }, []);

  const createNewChat = useCallback(() => {
    const newConv = {
      id: generateId(),
      title: '',
      messages: [],
      createdAt: new Date().toISOString(),
    };
    updateConversations(prev => [newConv, ...prev]);
    setActiveId(newConv.id);
    setActiveConversationId(newConv.id);
    setSidebarOpen(false);
  }, [updateConversations]);

  const selectConversation = useCallback((id) => {
    setActiveId(id);
    setActiveConversationId(id);
    setSidebarOpen(false);
  }, []);

  const deleteConversation = useCallback((id) => {
    updateConversations(prev => prev.filter(c => c.id !== id));
    if (activeId === id) {
      const remaining = conversations.filter(c => c.id !== id);
      const newActiveId = remaining.length > 0 ? remaining[0].id : null;
      setActiveId(newActiveId);
      setActiveConversationId(newActiveId);
    }
  }, [activeId, conversations, updateConversations]);

  const handleSend = useCallback(async (text) => {
    if (!text.trim() || isLoading) return;

    let currentId = activeId;
    if (!currentId) {
      const newConv = {
        id: generateId(),
        title: '',
        messages: [],
        createdAt: new Date().toISOString(),
      };
      currentId = newConv.id;
      updateConversations(prev => [newConv, ...prev]);
      setActiveId(currentId);
      setActiveConversationId(currentId);
    }

    const userMsg = { role: 'user', content: text, timestamp: new Date().toISOString() };

    updateConversations(prev => prev.map(c => {
      if (c.id !== currentId) return c;
      const updated = { ...c, messages: [...c.messages, userMsg] };
      if (!c.title) {
        updated.title = text.length > 40 ? text.substring(0, 40) + '...' : text;
      }
      return updated;
    }));

    setIsLoading(true);

    try {
      const currentConv = conversations.find(c => c.id === currentId);
      const history = currentConv ? currentConv.messages : [];

      const result = await sendMessage(text, history, apiKey);

      const assistantMsg = {
        role: 'assistant',
        content: result.response,
        intent: result.intent,
        sources: result.sources,
        timestamp: new Date().toISOString(),
      };

      updateConversations(prev => prev.map(c => {
        if (c.id !== currentId) return c;
        return { ...c, messages: [...c.messages, assistantMsg] };
      }));
    } catch (error) {
      const errorMsg = {
        role: 'assistant',
        content: `⚠️ ${error.message}`,
        timestamp: new Date().toISOString(),
      };
      updateConversations(prev => prev.map(c => {
        if (c.id !== currentId) return c;
        return { ...c, messages: [...c.messages, errorMsg] };
      }));
    } finally {
      setIsLoading(false);
    }
  }, [activeId, apiKey, conversations, isLoading, updateConversations]);

  const handleClearAll = useCallback(() => {
    clearAllData();
    setConversations([]);
    setActiveId(null);
    setApiKeyState('');
    setThemeState('dark');
  }, []);

  return (
    <div className="app">
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        onSelect={selectConversation}
        onNew={createNewChat}
        onDelete={deleteConversation}
        onOpenSettings={() => setShowSettings(true)}
        isOpen={sidebarOpen}
      />

      <div className="main-area">
        <div className="chat-header">
          <div className="chat-header-left">
            <button className="mobile-menu-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
              ☰
            </button>
            <h2>{activeConversation?.title || 'NexusChat'}</h2>
            <div
              className="status-dot"
              title={serverStatus ? 'Server connected' : 'Server offline'}
              style={{ background: serverStatus ? 'var(--success)' : 'var(--error)' }}
            />
          </div>
          <div className="chat-header-right">
            <button
              className="theme-toggle"
              onClick={() => {
                const newTheme = theme === 'dark' ? 'light' : 'dark';
                setThemeState(newTheme);
                setTheme(newTheme);
              }}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
          </div>
        </div>

        <ChatWindow
          messages={messages}
          isLoading={isLoading}
          onQuickAction={handleSend}
        />

        <ChatInput
          onSend={handleSend}
          disabled={isLoading}
          hasApiKey={!!apiKey}
        />
      </div>

      {showSettings && (
        <SettingsPanel
          onClose={() => setShowSettings(false)}
          onApiKeyChange={setApiKeyState}
          onThemeChange={setThemeState}
          onClearAll={handleClearAll}
        />
      )}
    </div>
  );
}
