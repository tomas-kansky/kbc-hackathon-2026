import React, { useState } from 'react';
import api from '../api';
import { useModal } from '../components/ModalContext';

const Invoices = () => {
  const [textInput, setTextInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { showModal } = useModal();
  const [result, setResult] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/invoices/generate', { text_input: textInput });
      setResult(res.data);
    } catch (err) {
      
      alert('Nejprve možná musíte nastavit profil firmy (Krok 1).');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h1>2. Generování a zasílání faktur</h1>
      <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
        Napište jednou větou, co jste komu prodali. Asistent vytvoří PDF a draft e-mailu.
      </p>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Zadání pro fakturu (volný text)</label>
          <textarea
            rows={4}
            value={textInput}
            onChange={e => setTextInput(e.target.value)}
            placeholder="Např.: Vyfakturuj firmě XYZ s.r.o. 40 hodin programování v sazbě 1000 Kč."
            required
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading && <div className="loader"></div>}
          Vytvořit fakturu magicky ✨
        </button>
      </form>

      {result && (
        <div className="result-box">
          <h3>Hotovo!</h3>
          <div style={{ marginBottom: '1rem' }}>
            <a href={`http://localhost:8001${result.pdf_url}`} target="_blank" rel="noreferrer" style={{ color: 'var(--primary-color)', fontWeight: 'bold', textDecoration: 'none' }}>
              📄 Otevřít vygenerované PDF
            </a>
          </div>
          <p><strong>Návrh průvodního e-mailu:</strong></p>
          <div className="result-content">{result.email_draft}</div>
        </div>
      )}
    </div>
  );
};

export default Invoices;
