import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const CompanySetup = () => {
  const [ico, setIco] = useState('');
  const [fetchingAres, setFetchingAres] = useState(false);
  const [alreadyInit, setAlreadyInit] = useState(false);

  const [aresData, setAresData] = useState<any>(null);
  const [mainServices, setMainServices] = useState('');
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    checkContext();
  }, []);

  const checkContext = async () => {
    try {
      const res = await api.get('/company/context');
      if (res.data && res.data.ico) {
        setAlreadyInit(true);
      } else {
        setAlreadyInit(false);
      }
    } catch (e) {
      console.error(e);
      setAlreadyInit(false);
    }
  }

  const handleFetchAres = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ico) return;
    setFetchingAres(true);
    try {
      const res = await api.get(`/company/ares/${ico}`);
      setAresData(res.data);
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Chyba při načítání dat z ARES. Zkontrolujte IČO.');
    } finally {
      setFetchingAres(false);
    }
  };

  const handleSaveInit = async () => {
    if (!mainServices) {
      alert("Vyplňte prosím hlavní služby pro správné fungování AI asistence.");
      return;
    }
    setSaving(true);
    try {
      const servicesArray = mainServices.split(',').map(s => s.trim()).filter(s => s);
      const payload = {
        ico: aresData.ico,
        company_name: aresData.company_name,
        address: aresData.address,
        vat_regime: aresData.dic ? 'Plátce DPH' : 'Neplátce',
        main_services: servicesArray
      };
      await api.post('/company/setup', payload);
      alert('Údaje uloženy. Aplikace je připravena!');
      navigate('/invoices');
    } catch (err) {
      console.error(err);
      alert('Chyba při ukládání nastavení.');
    } finally {
      setSaving(false);
    }
  };

  if (alreadyInit) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <h1 style={{ color: 'var(--success)' }}>Firma už je inicializována ✓</h1>
        <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
          Vaše firma už je v systému nalezena a Master Prompt byl vygenerován. Prvotní iniciaci nelze provést znovu.
        </p>
        <button onClick={() => navigate('/invoices')}>
          Přejít na Faktury
        </button>
      </div>
    )
  }

  return (
    <div className="card">
      <h1>Prvotní iniciace</h1>
      <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
        Začněte zadáním IČO. Asistent si automaticky stáhne dostupné údaje z registru ARES a připraví váš profil.
      </p>

      {!aresData ? (
        <div style={{ padding: '2rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', textAlign: 'center' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>Identifikace přes ARES</h3>
          <form onSubmit={handleFetchAres} style={{ display: 'flex', gap: '1rem', maxWidth: '500px', margin: '0 auto' }}>
            <input
              type="text"
              value={ico}
              onChange={e => setIco(e.target.value)}
              placeholder="Zadejte IČO (např. 04308697)"
              required
              style={{ flex: 1, padding: '1rem', fontSize: '1.1rem' }}
            />
            <button type="submit" disabled={fetchingAres} style={{ padding: '0 2rem' }}>
              {fetchingAres ? 'Vyhledávám...' : 'Najít firmu'}
            </button>
          </form>
        </div>
      ) : (
        <div style={{ padding: '2rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>Nalezené údaje (ARES)</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: '1rem', marginBottom: '2rem', fontSize: '1.05rem' }}>
            <strong style={{ color: 'var(--text-secondary)' }}>IČO:</strong> <span>{aresData.ico}</span>
            <strong style={{ color: 'var(--text-secondary)' }}>Firma/Jméno:</strong> <span>{aresData.company_name}</span>
            <strong style={{ color: 'var(--text-secondary)' }}>Sídlo:</strong> <span>{aresData.address}</span>
            <strong style={{ color: 'var(--text-secondary)' }}>Režim DPH:</strong> <span>{aresData.dic ? `Plátce DPH (DIČ: ${aresData.dic})` : 'Neplátce nebo nezjištěno'}</span>
          </div>

          <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1.5rem' }}>
            <h4 style={{ marginBottom: '1rem' }}>Poslední krok: Co děláte?</h4>
            <p style={{ marginBottom: '1rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Pro správnost AI asistence a daňových tipů popište své hlavní služby či produkty (oddělené čárkou).</p>
            <input
              type="text"
              value={mainServices}
              onChange={e => setMainServices(e.target.value)}
              placeholder="např. instalatérské práce, prodej hardwaru, marketingová konzultace..."
              required
              style={{ marginBottom: '1.5rem' }}
            />
            <button onClick={handleSaveInit} disabled={saving} style={{ width: '100%' }}>
              {saving ? 'Ukládám a konfigruji AI...' : 'Uložit a začít používat aplikaci'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanySetup;
