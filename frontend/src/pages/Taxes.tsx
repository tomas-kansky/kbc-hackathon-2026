import { useState, useEffect } from 'react';
import api from '../api';

interface Deadline {
  title: string;
  date: string;
  description: string;
  type: string;
}

const Taxes = () => {
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    const fetchDeadlines = async () => {
      try {
        const res = await api.get('/taxes/deadlines');
        setDeadlines(res.data);
      } catch (err) {
        console.error("Failed to fetch deadlines", err);
      }
    };
    fetchDeadlines();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/taxes/check-expense', { description: desc, amount: parseFloat(amount) || 0 });
      setResult(res.data);
    } catch (err) {
      alert('Chyba při kontrole uznatelnosti. Zkontrolujte připojení k asistentovi.');
    } finally {
      setLoading(false);
    }
  };

  const isOverdue = (dateStr: string) => {
    return new Date(dateStr) < new Date();
  };

  return (
    <div className="taxes-page">
      <header className="page-header">
        <h1>📑 Daňová agenda</h1>
        <p>Hlídač termínů a asistent pro uznatelnost nákladů</p>
      </header>

      <div className="taxes-grid">
        {/* Left Column: Deadlines */}
        <section className="card deadlines-section">
          <h2>📅 Daňový kalendář</h2>
          <p className="subtitle">Přehled blížících se termínů pro vaše podnikání.</p>

          <div className="deadline-list">
            {deadlines.length > 0 ? (
              deadlines.map((d, idx) => (
                <div key={idx} className={`deadline-item ${isOverdue(d.date) ? 'past' : ''}`}>
                  <div className="deadline-date">
                    <span className="day">{new Date(d.date).getDate()}</span>
                    <span className="month">{new Date(d.date).toLocaleString('cs-CZ', { month: 'short' })}</span>
                  </div>
                  <div className="deadline-info">
                    <h3>{d.title}</h3>
                    <p>{d.description}</p>
                    <span className="full-date">{new Date(d.date).toLocaleDateString('cs-CZ')}</span>
                  </div>
                  <div className="deadline-status">
                    {isOverdue(d.date) ? '✅ Splněno' : '🕒 Blíží se'}
                  </div>
                </div>
              ))
            ) : (
              <p>Načítám termíny...</p>
            )}
          </div>
        </section>

        {/* Right Column: Expense Checker */}
        <section className="card check-section">
          <h2>🔍 Rychlá kontrola uznatelnosti</h2>
          <p className="subtitle">Zeptejte se, zda je nákup daňově uznatelný.</p>

          <form onSubmit={handleSubmit} className="compact-form">
            <div className="form-group">
              <label>Popis nákupu</label>
              <input
                type="text"
                placeholder="např. Macbook Air pro programování"
                value={desc}
                onChange={e => setDesc(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Předpokládaná částka (Kč)</label>
              <input
                type="number"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <div className="loader"></div> : 'Analyzovat náklad'}
            </button>
          </form>

          {result && (
            <div className={`result-box-detailed ${result.is_deductible ? 'success' : 'danger'}`}>
              <div className="result-header">
                <span className="icon">{result.is_deductible ? '✅' : '❌'}</span>
                <h3>{result.is_deductible ? 'Uznatelný náklad' : 'Nedaňový náklad'}</h3>
              </div>
              <p className="reasoning">{result.reasoning}</p>
              <div className="advice-footer">
                <small>* Toto je AI doporučení. Pro finální jistotu konzultujte s účetní.</small>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Taxes;
