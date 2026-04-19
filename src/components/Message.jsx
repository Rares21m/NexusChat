export default function Message({ message }) {
  const { role, content, intent, sources, timestamp } = message;
  const isUser = role === 'user';

  const formatContent = (text) => {
    let html = text
      .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/^\d+\.\s+(.+)$/gm, '<li>$1</li>')
      .replace(/^[-•]\s+(.+)$/gm, '<li>$1</li>');

    html = html.replace(/(<li>.*<\/li>\n?)+/gs, (match) => `<ol>${match}</ol>`);
    html = html.split('\n\n').map(p => {
      if (p.startsWith('<pre>') || p.startsWith('<ol>') || p.startsWith('<ul>')) return p;
      return `<p>${p}</p>`;
    }).join('');

    return html;
  };

  const formatTime = (ts) => {
    if (!ts) return '';
    const date = new Date(ts);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={`message ${role}`}>
      <div className="message-avatar">
        {isUser ? '👤' : '🧠'}
      </div>
      <div>
        <div
          className="message-content"
          dangerouslySetInnerHTML={{ __html: formatContent(content) }}
        />
        <div className="message-meta">
          <span>{formatTime(timestamp)}</span>
          {!isUser && intent && intent.confidence > 0.3 && (
            <span className="intent-badge">
              🎯 {intent.intent} {Math.round(intent.confidence * 100)}%
            </span>
          )}
        </div>
        {!isUser && sources && sources.length > 0 && (
          <div className="source-tags">
            {sources.map((s, i) => (
              <span key={i} className="source-tag">📄 {s.title}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
