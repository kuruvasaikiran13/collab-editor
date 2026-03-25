import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { SocketProvider } from './context/SocketContext';
import Home from './components/Home';
import Editor from './components/Editor';

function App() {
  return (
    <SocketProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/documents/:id" element={<Editor />} />
        </Routes>
      </Router>
    </SocketProvider>
  );
}

export default App;
