import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import './Home.css';

const Home = () => {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchDocs = async () => {
    try {
      const { data } = await axios.get('/documents');
      setDocs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  const createDocument = async () => {
    const { data } = await axios.post('http://localhost:5000/api/documents', { title: 'Untitled Document' });
    navigate(`/documents/${data._id}`);
  };

  const deleteDocument = async (e, id) => {
    e.stopPropagation();
    await axios.delete(`/documents/${id}`);
    setDocs((prev) => prev.filter((d) => d._id !== id));
  };

  const openDoc = (id) => navigate(`/documents/${id}`);

  return (
    <div className="home">
      <header className="home-header">
        <div className="logo">
          <span className="logo-icon">✦</span>
          <h1>CollabDocs</h1>
        </div>
        <p className="tagline">Real-time collaborative editing</p>
      </header>

      <main className="home-main">
        <div className="section-header">
          <h2>Your Documents</h2>
          <button className="btn-create" onClick={createDocument}>
            <span>+</span> New Document
          </button>
        </div>

        {loading ? (
          <div className="loading-grid">
            {[1, 2, 3].map((n) => (
              <div key={n} className="doc-skeleton" />
            ))}
          </div>
        ) : docs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📄</div>
            <h3>No documents yet</h3>
            <p>Create your first document to get started</p>
            <button className="btn-create" onClick={createDocument}>
              Create Document
            </button>
          </div>
        ) : (
          <div className="docs-grid">
            {docs.map((doc) => (
              <div key={doc._id} className="doc-card" onClick={() => openDoc(doc._id)}>
                <div className="doc-card-preview">
                  <div className="preview-lines">
                    <div className="preview-line title-line" />
                    <div className="preview-line" />
                    <div className="preview-line short" />
                  </div>
                </div>
                <div className="doc-card-info">
                  <h3 className="doc-title">{doc.title || 'Untitled Document'}</h3>
                  <p className="doc-date">
                    {new Date(doc.updatedAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </p>
                </div>
                <button
                  className="btn-delete"
                  onClick={(e) => deleteDocument(e, doc._id)}
                  title="Delete"
                >
                  🗑
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Home;
