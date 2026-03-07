import React, { useState, useEffect } from 'react';
import api from '../api';

const CompanySetup = () => {
  const [form, setForm] = useState({ ico: '', vat_regime: 'Neplátce', main_services: '' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const servicesArray = form.main_services.split(',').map(s => s.trim());
      const res = await api.post('/company/setup', { ...form, main_services: servicesArray });
      setResult(res.data);
    } catch (err) {
      console.error(err);
      alert('Chyba při komunikaci se serverem.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h1>1. Inicializace a profil firmy</h1>
      <p style={{marginBottom: '2rem', color: 'var(--text-secondary)'}}>
        Nastavte svůj byznysový profil. AI asistent si vytvoří Master Prompt a provede základní audit.
      </p>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>IČO</label>
          <input type="text" value={form.ico} onChange={e => setForm({...form, ico: e.target.value})} placeholder="Např. 12345678" required />
        </div>
        <div className="form-group">
          <label>Režim DPH</label>
          <select value={form.vat_regime} onChange={e => setForm({...form, vat_regime: e.target.value})}>
            <option>Neplátce</option>
            <option>Plátce DPH</option>
            <option>Identifikovaná osoba</option>
          </select>
        </div>
        <div className="form-group">
          <label>Hlavní služby (oddělené čárkou)</label>
          <input type="text" value={form.main_services} onChange={e => setForm({...form, main_services: e.target.value})} placeholder="IT konzultace, programování..." required />
        </div>
        
        <button type="submit" disabled={loading}>
          {loading && <div className="loader"></div>}
          Uložit & Generovat Master Prompt
        </button>
      </form>

      {result && (
        <div className="result-box">
          <h3>Výsledek auditu a Master Prompt</h3>
          <p><strong>Zpráva k auditu:</strong></p>
          <div className="result-content" style={{marginBottom: '1rem'}}>{result.audit_notes}</div>
          <p><strong>Vygenerovaný Master Prompt pro Asistenta:</strong></p>
          <div className="result-content">{result.master_prompt}</div>
        </div>
      )}
    </div>
  );
};

export default CompanySetup;
