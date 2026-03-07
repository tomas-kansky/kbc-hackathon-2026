import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useModal } from '../components/ModalContext';
import api from '../api';

const Settings = () => {
  const [form, setForm] = useState({
    ico: '',
    company_name: '',
    address: '',
    vat_regime: 'Neplátce',
    main_services: ''
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  const { showModal } = useModal();

  useEffect(() => {
    fetchContext();
  }, []);

  const fetchContext = async () => {
    try {
      const res = await api.get('/company/context');
      if (res.data) {
        setForm({
          ico: res.data.ico || '',
          company_name: res.data.company_name || '',
          address: res.data.address || '',
          vat_regime: res.data.vat_regime || 'Neplátce',
          main_services: res.data.main_services ? res.data.main_services.join(', ') : ''
        });
      }
    } catch (e) {
      
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    try {
      const servicesArray = form.main_services.split(',').map(s => s.trim()).filter(s => s);
      await api.post('/company/setup', { ...form, main_services: servicesArray });
      setSuccess(true);
      fetchContext();
    } catch (err) {
      
      showModal({ title: 'Chyba', message: 'Chyba při ukládání nastavení.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (window.confirm("FATALNÍ AKCE: Opravdu chcete smazat kontext firmy, identitu a AI Master Prompt? Aplikace se vrátí do stavu ARES iniciace.")) {
      try {
        await api.delete('/company/reset');
        alert("Kontext kompletně vymazán.");
        window.location.href = '/setup';
      } catch (err) {
        
        alert("Chyba při mazání.");
      }
    }
  }

  return (
    <div className="card">
      <h1>Nastavení profilu</h1>
      <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
        Ruční úprava firemních údajů. Změny se projeví u AI asistenta automaticky na pozadí.
      </p>

      {success && (
        <div style={{ padding: '1rem', backgroundColor: '#d1fae5', color: '#065f46', borderRadius: '8px', marginBottom: '1.5rem' }}>
          ✓ Změny byly úspěšně uloženy a asistent byl zaktualizován.
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label>IČO</label>
            <input type="text" value={form.ico} onChange={e => setForm({ ...form, ico: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Jméno firmy / Název</label>
            <input type="text" value={form.company_name} onChange={e => setForm({ ...form, company_name: e.target.value })} required />
          </div>
        </div>

        <div className="form-group">
          <label>Sídlo</label>
          <input type="text" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} required />
        </div>

        <div className="form-group">
          <label>Režim DPH</label>
          <select value={form.vat_regime} onChange={e => setForm({ ...form, vat_regime: e.target.value })}>
            <option>Neplátce</option>
            <option>Plátce DPH</option>
            <option>Identifikovaná osoba</option>
          </select>
        </div>

        <div className="form-group">
          <label>Hlavní služby (co nejkonkrétněji, oddělené čárkou)</label>
          <input
            type="text"
            value={form.main_services}
            onChange={e => setForm({ ...form, main_services: e.target.value })}
            required
          />
        </div>

        <button type="submit" disabled={loading} style={{ marginTop: '1rem', width: '100%' }}>
          {loading && <div className="loader"></div>}
          Uložit změny
        </button>
      </form>

      <div style={{ marginTop: '4rem', paddingTop: '2rem', borderTop: '1px solid #e2e8f0' }}>
        <h3 style={{ color: 'var(--danger)', marginBottom: '1rem' }}>Nouzové akce (Danger Zone)</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.9rem' }}>Tímto trvale vymažete identitu firmy z databáze a odstraníte AI Master prompt. Aplikaci bude nutné spustit znovu z kroku Iniciace (ARES).</p>
        <button
          onClick={handleReset}
          style={{ backgroundColor: 'var(--danger)', display: 'block' }}
        >
          💥 Zcela resetovat Master Prompt a Data (Master Reset)
        </button>
      </div>
    </div>
  );
};

export default Settings;
