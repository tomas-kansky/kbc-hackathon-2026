import React, { useState } from 'react';
import api from '../api';
import { useModal } from '../components/ModalContext';

const Taxes = () => {
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const { showModal } = useModal();
  const [result, setResult] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/taxes/check-expense', { description: desc, amount: parseFloat(amount) || 0 });
      setResult(res.data);
    } catch (err) {
      
      alert('Nejprve možná musíte nastavit profil firmy (Krok 1).');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h1>3. Posouzení daňové uznatelnosti</h1>
      <p style={{marginBottom: '2rem', color: 'var(--text-secondary)'}}>
        Zadejte náklad a asistent vám poradí, zda a jak si jej můžete dát do daní.
      </p>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Popis nákladu (např. 'Nový iPhone 15', 'Oběd s klientem')</label>
          <input type="text" value={desc} onChange={e => setDesc(e.target.value)} required />
        </div>
        <div className="form-group">
          <label>Částka (Kč) - orientačně</label>
          <input type="number" value={amount} onChange={e => setAmount(e.target.value)} required />
        </div>
        
        <button type="submit" disabled={loading}>
          {loading && <div className="loader"></div>}
          Zkontrolovat uznatelnost
        </button>
      </form>

      {result && (
        <div className="result-box">
          <span className={`badge ${result.is_deductible ? 'success' : 'danger'}`}>
            {result.is_deductible ? '✓ Daňově uznatelné (nebo částečně)' : '✗ Nedaňový náklad'}
          </span>
          <p><strong>Vysvětlení a raději si dejte pozor na:</strong></p>
          <div className="result-content">{result.reasoning}</div>
        </div>
      )}
    </div>
  );
};

export default Taxes;
