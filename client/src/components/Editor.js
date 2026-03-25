import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDocument } from '../hooks/useDocument';
import './Editor.css';

// Random user colors
const USER_COLORS = ['#e74c3c', '#3498db', '#2ecc71', '#9b59b6', '#f39c12', '#1abc9c', '#e67e22'];
const randomColor = () => USER_COLORS[Math.floor(Math.random() * USER_COLORS.length)];
const randomName = () => `User${Math.floor(Math.random() * 9000 + 1000)}`;

const Editor = () => {
  const { id: docId } = useParams();
  const navigate = useNavigate();
  const [userName] = useState(() => localStorage.getItem('collab_username') || randomName());
  const [userColor] = useState(() => localStorage.getItem('collab_color') || randomColor());
  const textareaRef = useRef(null);

  // Save username/color for session
  useEffect(() => {
    localStorage.setItem('collab_username', userName);
    localStorage.setItem('collab_color', userColor);
  }, [userName, userColor]);

  const {
    content,
    title,
    users,
    saved,
    handleChange,
    handleTitleChange,
    handleCursorMove
  } = useDocument(docId, userName, userColor);

  const onTextChange = (e) => {
    handleChange(e.target.value);
  };

  const onKeyUp = () => {
    if (textareaRef.current) {
      handleCursorMove(textareaRef.current.selectionStart);
    }
  };

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const charCount = content.length;

  return (
    <div className="editor-layout">
      {/* Toolbar */}
      <header className="toolbar">
        <div className="toolbar-left">
          <button className="btn-back" onClick={() => navigate('/')}>
            ← Back
          </button>
          <input
            className="title-input"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Untitled Document"
          />
        </div>

        <div className="toolbar-center">
          <div className="save-status">
            <span className={`save-dot ${saved ? 'saved' : 'saving'}`} />
            <span>{saved ? 'Saved' : 'Saving...'}</span>
          </div>
        </div>

        <div className="toolbar-right">
          <div className="active-users">
            {users.map((u) => (
              <div
                key={u.socketId}
                className="user-avatar"
                style={{ background: u.color }}
                title={u.name}
              >
                {u.name.charAt(0).toUpperCase()}
              </div>
            ))}
          </div>
          <div className="user-badge" style={{ borderColor: userColor }}>
            <span className="user-dot" style={{ background: userColor }} />
            {userName}
          </div>
        </div>
      </header>

      {/* Editor Area */}
      <div className="editor-container">
        <div className="editor-paper">
          <textarea
            ref={textareaRef}
            className="editor-textarea"
            value={content}
            onChange={onTextChange}
            onKeyUp={onKeyUp}
            onClick={onKeyUp}
            placeholder="Start writing your document here...

Use this editor to collaborate in real-time with others. Share the URL to invite collaborators."
            spellCheck
          />
        </div>
      </div>

      {/* Status bar */}
      <footer className="status-bar">
        <span>{wordCount} words</span>
        <span>{charCount} characters</span>
        <span className="collab-count">
          {users.length} {users.length === 1 ? 'person' : 'people'} editing
        </span>
        <span className="doc-id">Doc ID: {docId?.slice(0, 8)}...</span>
        <button
          className="btn-copy-link"
          onClick={() => {
            navigator.clipboard.writeText(window.location.href);
            alert('Link copied! Share it to collaborate.');
          }}
        >
          📋 Copy Link
        </button>
      </footer>
    </div>
  );
};

export default Editor;
