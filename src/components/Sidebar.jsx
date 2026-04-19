export default function Sidebar({ conversations, activeId, onSelect, onNew, onDelete, onOpenSettings, isOpen }) {
  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <div className="logo-icon">🧠</div>
          <h1>NexusChat</h1>
        </div>
        <button className="new-chat-btn" onClick={onNew}>
          <span>＋</span> New Chat
        </button>
      </div>

      <div className="sidebar-conversations">
        {conversations.length === 0 && (
          <div style={{ textAlign: 'center', padding: '24px 12px', color: 'var(--text-muted)', fontSize: 13 }}>
            No conversations yet.<br />Start a new chat!
          </div>
        )}
        {conversations.map(conv => (
          <div
            key={conv.id}
            className={`conversation-item ${conv.id === activeId ? 'active' : ''}`}
            onClick={() => onSelect(conv.id)}
          >
            <span className="conv-icon">💬</span>
            <span className="conv-title">{conv.title || 'New Chat'}</span>
            <button
              className="conv-delete"
              onClick={(e) => { e.stopPropagation(); onDelete(conv.id); }}
              title="Delete conversation"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <div className="sidebar-footer">
        <button className="settings-btn" onClick={onOpenSettings}>
          <span>⚙️</span> Settings
        </button>
      </div>
    </aside>
  );
}
