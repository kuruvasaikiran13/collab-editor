import { useState, useEffect, useCallback, useRef } from 'react';
import { useSocket } from '../context/SocketContext';

const SAVE_INTERVAL_MS = 2000;

export const useDocument = (docId, userName, userColor) => {
  const socket = useSocket();
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('Untitled Document');
  const [users, setUsers] = useState([]);
  const [saved, setSaved] = useState(true);
  const [cursors, setCursors] = useState({});
  const saveTimerRef = useRef(null);

  // Join document room
  useEffect(() => {
    if (!socket || !docId) return;
    socket.emit('join-document', { docId, userName, userColor });
  }, [socket, docId, userName, userColor]);

  // Load document from server
  useEffect(() => {
    if (!socket) return;
    socket.on('load-document', ({ content: c, title: t }) => {
      setContent(c);
      setTitle(t);
    });
    return () => socket.off('load-document');
  }, [socket]);

  // Receive changes from other users
  useEffect(() => {
    if (!socket) return;
    socket.on('receive-changes', (delta) => {
      setContent(delta);
    });
    return () => socket.off('receive-changes');
  }, [socket]);

  // Receive title updates
  useEffect(() => {
    if (!socket) return;
    socket.on('title-updated', (t) => setTitle(t));
    return () => socket.off('title-updated');
  }, [socket]);

  // Users in room
  useEffect(() => {
    if (!socket) return;
    socket.on('users-update', (u) => setUsers(u));
    return () => socket.off('users-update');
  }, [socket]);

  // Save confirmation
  useEffect(() => {
    if (!socket) return;
    socket.on('document-saved', () => setSaved(true));
    return () => socket.off('document-saved');
  }, [socket]);

  // Remote cursors
  useEffect(() => {
    if (!socket) return;
    socket.on('cursor-update', (data) => {
      setCursors((prev) => ({ ...prev, [data.socketId]: data }));
    });
    socket.on('cursor-remove', (sid) => {
      setCursors((prev) => {
        const next = { ...prev };
        delete next[sid];
        return next;
      });
    });
    return () => {
      socket.off('cursor-update');
      socket.off('cursor-remove');
    };
  }, [socket]);

  // Handle local content change
  const handleChange = useCallback(
    (newContent) => {
      setContent(newContent);
      setSaved(false);
      if (socket) {
        socket.emit('send-changes', { docId, delta: newContent });
      }
      // Auto-save debounce
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        if (socket) socket.emit('save-document', { docId, content: newContent });
      }, SAVE_INTERVAL_MS);
    },
    [socket, docId]
  );

  // Handle title change
  const handleTitleChange = useCallback(
    (newTitle) => {
      setTitle(newTitle);
      if (socket) socket.emit('update-title', { docId, title: newTitle });
    },
    [socket, docId]
  );

  // Handle cursor move
  const handleCursorMove = useCallback(
    (position) => {
      if (socket) socket.emit('cursor-move', { docId, position, userName, userColor });
    },
    [socket, docId, userName, userColor]
  );

  return { content, title, users, saved, cursors, handleChange, handleTitleChange, handleCursorMove };
};
