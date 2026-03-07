import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useModal } from '../components/ModalContext';

interface CompanySetupProps {
  onInitSuccess: () => void;
}

const CompanySetup: React.FC<CompanySetupProps> = ({ onInitSuccess }) => {
  const [ico, setIco] = useState('');
  const [fetchingAres, setFetchingAres] = useState(false);
  const [aresData, setAresData] = useState<any>(null);
  const [bankAccount, setBankAccount] = useState('');

  // NACE aktivity a vlastní služby
  const [activities, setActivities] = useState<any[]>([]);
  const [customActivities, setCustomActivities] = useState<string[]>([]);
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
  const [mainServices, setMainServices] = useState('');
  const [customActivities, setCustomActivities] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);

  // Našeptávač CZ-NACE
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);

  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const { showModal } = useModal();

<<<<<<< HEAD
  // Vyhledávání CZ-NACE při psaní
  React.useEffect(() => {
    const timer = setTimeout(async () => {
      if (mainServices.length >= 3) {
        setSearching(true);
        try {
          const res = await api.get(`/company/nace/search?q=${mainServices}`);
          setSuggestions(res.data);
        } catch (e) {
          console.error("Search failed", e);
=======
  // Hledání v NACE při psaní
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (mainServices.trim().length >= 3) {
        setSearching(true);
        try {
          const res = await api.get(`/company/nace/search?q=${encodeURIComponent(mainServices)}`);
          setSuggestions(res.data);
        } catch (err) {
          console.error("Chyba vyhledávání NACE", err);
>>>>>>> origin/main
        } finally {
          setSearching(false);
        }
      } else {
        setSuggestions([]);
      }
    }, 400);
<<<<<<< HEAD
=======

>>>>>>> origin/main
    return () => clearTimeout(timer);
  }, [mainServices]);

  const handleFetchAres = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ico) return;
    setFetchingAres(true);
    try {
      const res = await api.get(`/company/ares/${ico}`);
      setAresData(res.data);
      if (res.data.activities) {
<<<<<<< HEAD
        setActivities(res.data.activities.map((a: any) => ({ ...a, isAres: true })));
        // Defaultně zaškrtneme všechny získané aktivity
        setSelectedActivities(res.data.activities.map((a: any) => a.description));
=======
        const aresActs = res.data.activities.map((a: any) => ({ ...a, isAres: true }));
        setActivities(aresActs);
        setSelectedActivities(aresActs.map((a: any) => a.description));
>>>>>>> origin/main
      }
      setCustomActivities([]);
    } catch (err: any) {
      showModal({ title: 'Chyba ARES', message: err.response?.data?.detail || 'Chyba při načítání dat z ARES. Zkontrolujte IČO.', type: 'error' });
    } finally {
      setFetchingAres(false);
    }
  };

<<<<<<< HEAD
  const handleAddCustomActivity = (e?: React.FormEvent, suggestion?: any) => {
    if (e) e.preventDefault();
    const service = suggestion ? suggestion.description : mainServices.trim();
    if (!service) return;

    if (!customActivities.includes(service) && !activities.some(a => a.description === service)) {
      if (suggestion) {
        setActivities(prev => {
          const alreadyHas = prev.some(a => a.code === suggestion.code);
          if (alreadyHas) return prev;
          return [...prev, { ...suggestion, isAres: false }];
        });
        setSelectedActivities(prev => [...prev, service]);
      } else {
        setCustomActivities(prev => [...prev, service]);
        setSelectedActivities(prev => [...prev, service]);
=======
  const handleAddCustomActivity = (code?: string, suggestion?: any) => {
    const desc = suggestion ? suggestion.description : mainServices.trim();
    if (!desc) return;

    if (suggestion) {
      // Pokud je to z NACE číselníku, přidáme to jako NACE aktivitu
      if (!activities.find(a => a.code === suggestion.code)) {
        setActivities(prev => [...prev, { ...suggestion, isAres: false }]);
        setSelectedActivities(prev => [...prev, suggestion.description]);
      }
    } else {
      // Jinak jako obyčejný string
      if (!customActivities.includes(desc) && !selectedActivities.includes(desc)) {
        setCustomActivities(prev => [...prev, desc]);
        setSelectedActivities(prev => [...prev, desc]);
>>>>>>> origin/main
      }
    }
    setMainServices('');
    setSuggestions([]);
  };

  const handleRemoveCustomActivity = (desc: string) => {
    setCustomActivities(prev => prev.filter(a => a !== desc));
    setSelectedActivities(prev => prev.filter(a => a !== desc));
  };

  const handleActivityToggle = (desc: string) => {
    setSelectedActivities(prev =>
      prev.includes(desc)
        ? prev.filter(a => a !== desc)
        : [...prev, desc]
    );
  };

  const handleSaveInit = async () => {
<<<<<<< HEAD
    // Validace: musí mít vybranou aspoň jednu činnost
    if (selectedActivities.length === 0) {
      showModal({ title: 'Chybí údaje', message: 'Vyberte alespoň jednu oblast podnikání ze seznamu, nebo přidejte vlastní.', type: 'error' });
=======
    const hasSelected = selectedActivities.length > 0;

    if (!hasSelected) {
      showModal({ title: 'Chybí údaje', message: 'Vyberte alespoň jednu oblast podnikání nebo doplňte vlastní.', type: 'error' });
>>>>>>> origin/main
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ico: aresData.ico,
        company_name: aresData.company_name,
        address: aresData.address,
        bank_account: bankAccount,
        vat_regime: aresData.is_vat_payer ? 'Plátce DPH' : 'Neplátce',
<<<<<<< HEAD
        main_services: selectedActivities,
=======
        main_services: selectedActivities, // Pro backend sjednotíme jako main_services
>>>>>>> origin/main
        activities: activities,
        selected_activities: selectedActivities
      };

      await api.post('/company/setup', payload);
      showModal({ title: 'Hotovo', message: 'Údaje uloženy. Aplikace je připravena!', type: 'success' });

      onInitSuccess();
      navigate('/invoices');
    } catch (err) {
      showModal({ title: 'Chyba', message: 'Chyba při ukládání nastavení.', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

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
              placeholder="Zadejte IČO (např. 08362700)"
              required
              style={{ flex: 1, padding: '1rem', fontSize: '1.1rem' }}
            />
            <button type="submit" disabled={fetchingAres} style={{ padding: '0 2rem' }}>
              {fetchingAres ? 'Vyhledávám...' : 'Najít firmu'}
            </button>
          </form>

          <div style={{ marginTop: '3rem', textAlign: 'left', background: '#ffffff', padding: '1.5rem', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <h4 style={{ color: 'var(--primary-color)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>💡</span> Zatím nepodnikáte? Jak začít jako FO (OSVČ)
            </h4>
            <div style={{ fontSize: '0.95rem', color: 'var(--text-main)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <p>Pokud ještě nemáte IČO a chcete začít podnikat jako fyzická osoba (OSVČ), proces je dnes velmi rychlý:</p>
              <ol style={{ paddingLeft: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <li><strong>Ohlášení živnosti:</strong> Lze provést na jakémkoliv Živnostenském úřadě, případně kompletně online s využitím Bankovní identity.</li>
                <li><strong>Jednotný registrační formulář (JRF):</strong> Vyplněním JRF se současně přihlásíte k dani z příjmů n Finančním úřadě, na vaší zdravotní pojišťovně a u OSSZ (sociální pojištění). Nemusíte tak obíhat 4 úřady.</li>
                <li><strong>Poplatek:</strong> Za ohlášení živnosti zaplatíte jednorázový správní poplatek 1 000 Kč.</li>
                <li><strong>Co budete potřebovat:</strong> Platný průkaz totožnosti (OP). Pro volné živnosti nepotřebujete dokládat kvalifikaci.</li>
                <li><strong>Přidělení IČO:</strong> Identifikační číslo vám bude přiděleno obvykle do několika pracovních dnů (často i dříve). <strong>Jakmile ho získáte, vraťte se sem k asistentovi!</strong></li>
              </ol>
            </div>
          </div>
        </div>
      ) : (
        <div style={{ padding: '2rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>Nalezené údaje (ARES)</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: '1rem', marginBottom: '2rem', fontSize: '1.05rem' }}>
            <strong style={{ color: 'var(--text-secondary)' }}>IČO:</strong> <span>{aresData.ico}</span>
            <strong style={{ color: 'var(--text-secondary)' }}>Firma/Jméno:</strong> <span>{aresData.company_name}</span>
            <strong style={{ color: 'var(--text-secondary)' }}>Sídlo:</strong> <span>{aresData.address}</span>
            <strong style={{ color: 'var(--text-secondary)' }}>Režim DPH:</strong> <span>{aresData.is_vat_payer ? `Plátce DPH (DIČ: ${aresData.dic})` : 'Neplátce'}</span>
          </div>

          <div className="form-group" style={{ marginBottom: '2rem', padding: '1rem', background: '#fff', borderRadius: '8px', border: '1px solid #3b82f6' }}>
            <label style={{ fontWeight: 600, color: '#1e40af' }}>🏦 Bankovní účet (pro faktury)</label>
            <input
              type="text"
              value={bankAccount}
              onChange={e => setBankAccount(e.target.value)}
              placeholder="Např. 123456789/0100"
              style={{ marginTop: '0.5rem' }}
            />
            <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.25rem' }}>Toto číslo se bude automaticky vkládat na vaše generované faktury.</p>
          </div>

          <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1.5rem' }}>
            <h4 style={{ marginBottom: '1rem' }}>V čem podnikáte?</h4>
            <p style={{ marginBottom: '1.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Toto jsou oblasti činnosti zjištěné z ARES. Zaškrtněte nebo odškrtněte to, čemu se aktuálně reálně věnujete. Pro AI je to klíčové.
            </p>

            <div style={{ marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {/* Sekce ARES aktivit */}
              {activities.map((act) => (
                <div key={act.code} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#ffffff', padding: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                  <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', cursor: 'pointer', fontWeight: 'normal', margin: 0 }}>
                    <input
                      type="checkbox"
                      checked={selectedActivities.includes(act.description)}
                      onChange={() => handleActivityToggle(act.description)}
                      style={{ width: '20px', height: '20px', marginTop: '2px', cursor: 'pointer' }}
                    />
                    <span>
                      <strong>{act.description}</strong><br />
                      <small style={{ color: 'var(--text-secondary)' }}>CZ-NACE kód: {act.code}</small>
                    </span>
                  </label>
                  {act.isAres ? (
                    <span style={{ fontSize: '0.8rem', color: '#10b981', background: '#ecfdf5', padding: '2px 8px', borderRadius: '4px' }}>
                      ✓ Synchronizováno s ARES
                    </span>
                  ) : (
                    <button
                      onClick={() => {
                        setActivities(prev => prev.filter(a => a.code !== act.code));
                        setSelectedActivities(prev => prev.filter(s => s !== act.description));
                      }}
                      style={{ padding: '4px 8px', background: 'transparent', color: '#ef4444', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}
                    >
                      &times;
                    </button>
                  )}
                </div>
              ))}

              {/* Sekce vlastních aktivit */}
              {customActivities.map((act, idx) => (
                <div key={`custom-${idx}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#ffffff', padding: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', fontWeight: 'normal', margin: 0 }}>
                    <input
                      type="checkbox"
                      checked={selectedActivities.includes(act)}
                      onChange={() => handleActivityToggle(act)}
                      style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                    />
                    <strong>{act}</strong>
                  </label>
                  <button
                    onClick={() => handleRemoveCustomActivity(act)}
                    style={{ padding: '4px 8px', background: 'transparent', color: '#ef4444', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}
                    title="Odebrat"
                  >
                    &times;
                  </button>
                </div>
              ))}
<<<<<<< HEAD
            </div>

            <div className="form-group" style={{ marginTop: '1.5rem', position: 'relative' }}>
              <label>Přidat vlastní službu / Upřesnění</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  value={mainServices}
                  onChange={e => setMainServices(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAddCustomActivity()}
                  placeholder="Napište název služby (např. Programování webů)..."
                  style={{ flex: 1 }}
                />
                <button type="button" onClick={() => handleAddCustomActivity()} style={{ whiteSpace: 'nowrap' }}>Přidat</button>
              </div>

              {/* Našeptávač */}
              {(searching || suggestions.length > 0) && (
                <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'white', border: '1px solid #e2e8f0', borderRadius: '4px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', zIndex: 50, marginTop: '2px', maxHeight: '200px', overflowY: 'auto' }}>
                  {searching ? (
                    <div style={{ padding: '0.75rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Hledám v CZ-NACE...</div>
                  ) : (
                    suggestions.map((s, idx) => (
                      <div
                        key={idx}
                        onClick={() => handleAddCustomActivity(undefined, s)}
                        style={{ padding: '0.75rem', cursor: 'pointer', borderBottom: '1px solid #f1f5f9', fontSize: '0.9rem' }}
                        onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'white')}
                      >
                        <div style={{ fontWeight: 'bold' }}>{s.description}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Kód: {s.code}</div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Feedback pro nenalezené činnosti */}
              {!searching && mainServices.length >= 3 && suggestions.length === 0 && (
                <div style={{ marginTop: '0.5rem', color: '#ef4444', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span>⚠️</span> Tato činnost v CZ-NACE neexistuje nebo je příliš specifická. Zkuste jiný název.
                </div>
              )}
=======
>>>>>>> origin/main
            </div>

            <div className="form-group" style={{ marginTop: '1.5rem', position: 'relative' }}>
              <label>Přidat vlastní službu / Upřesnění</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  value={mainServices}
                  onChange={e => setMainServices(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAddCustomActivity()}
                  placeholder="Napište název služby (např. Programování webů)..."
                  style={{ flex: 1 }}
                />
                <button type="button" onClick={() => handleAddCustomActivity()} style={{ whiteSpace: 'nowrap' }}>Přidat</button>
              </div>

              {/* Našeptávač */}
              {(searching || suggestions.length > 0) && (
                <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'white', border: '1px solid #e2e8f0', borderRadius: '4px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', zIndex: 50, marginTop: '2px', maxHeight: '200px', overflowY: 'auto' }}>
                  {searching ? (
                    <div style={{ padding: '0.75rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Hledám v CZ-NACE...</div>
                  ) : (
                    suggestions.map((s, idx) => (
                      <div
                        key={idx}
                        onClick={() => handleAddCustomActivity(undefined, s)}
                        style={{ padding: '0.75rem', cursor: 'pointer', borderBottom: '1px solid #f1f5f9', fontSize: '0.9rem' }}
                        onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'white')}
                      >
                        <div style={{ fontWeight: 'bold' }}>{s.description}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Kód: {s.code}</div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <button onClick={handleSaveInit} disabled={saving} style={{ width: '100%', marginTop: '2rem', padding: '1rem', fontSize: '1.1rem' }}>
              {saving ? 'Ukládám a konfigruji AI pro vaše obory...' : 'Uložit a začít používat aplikaci'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanySetup;
