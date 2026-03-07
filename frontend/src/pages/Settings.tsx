import React, { useState, useEffect } from 'react';
import api from '../api';
import { useModal } from '../components/ModalContext';

const Settings = () => {
  const [form, setForm] = useState({
    ico: '',
    company_name: '',
    address: '',
    vat_regime: 'Neplátce',
    bank_account: ''
  });

  const [activities, setActivities] = useState<any[]>([]);
  const [customActivities, setCustomActivities] = useState<string[]>([]);
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
  const [customActivities, setCustomActivities] = useState<string[]>([]);
  const [newService, setNewService] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);

  const [newService, setNewService] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);

  const [loading, setLoading] = useState(false);
  const { showModal } = useModal();

  useEffect(() => {
    fetchContext();
  }, []);

<<<<<<< HEAD
  // Vyhledávání CZ-NACE při psaní
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (newService.length >= 3) {
        setSearching(true);
        try {
          const res = await api.get(`/company/nace/search?q=${newService}`);
          setSuggestions(res.data);
        } catch (e) {
          console.error("Search failed", e);
=======
  // Našeptávač CZ-NACE
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (newService.trim().length >= 3) {
        setSearching(true);
        try {
          const res = await api.get(`/company/nace/search?q=${encodeURIComponent(newService)}`);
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
  }, [newService]);

  const fetchContext = async () => {
    try {
      const res = await api.get('/company/context');
      if (res.data) {
<<<<<<< HEAD
        const aresActs = res.data.activities || [];
        const selected = res.data.selected_activities || [];
        const mainServs = res.data.main_services || [];

        setActivities(aresActs.map((a: any) => ({ ...a, isAres: true })));
        setSelectedActivities(selected);

        // Custom aktivity jsou ty, které jsou v main_services, ale nejsou v ARES listu (podle jména)
        const aresNames = aresActs.map((a: any) => a.description);
        const custom = mainServs.filter((s: string) => !aresNames.includes(s));
        setCustomActivities(custom);
=======
        const allActs = res.data.activities || [];
        const selActs = res.data.selected_activities || [];

        setActivities(allActs);
        setSelectedActivities(selActs);

        // Custom aktivity jsou ty, které jsou v selected_activities, ale nejsou v activities (NACE)
        const naceDescs = allActs.map((a: any) => a.description);
        const customs = selActs.filter((s: string) => !naceDescs.includes(s));
        setCustomActivities(customs);
>>>>>>> origin/main

        setForm({
          ico: res.data.ico || '',
          company_name: res.data.company_name || '',
          address: res.data.address || '',
          vat_regime: res.data.vat_regime || 'Neplátce',
<<<<<<< HEAD
          main_services: '', // Toto už nebudeme používat v inputu
=======
>>>>>>> origin/main
          bank_account: res.data.bank_account || ''
        });
      }
    } catch (e) {
      console.error("No profile yet");
    }
  }

<<<<<<< HEAD
  const handleAddCustomActivity = (e?: React.FormEvent, suggestion?: any) => {
    if (e) e.preventDefault();

    // Pokud přidáváme ze sugesce, použijeme její description
    const service = suggestion ? suggestion.description : newService.trim();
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
    const desc = suggestion ? suggestion.description : newService.trim();
    if (!desc) return;

    if (suggestion) {
      if (!activities.find(a => a.code === suggestion.code)) {
        setActivities(prev => [...prev, { ...suggestion, isAres: false }]);
        setSelectedActivities(prev => [...prev, suggestion.description]);
      }
    } else {
      if (!customActivities.includes(desc) && !selectedActivities.includes(desc)) {
        setCustomActivities(prev => [...prev, desc]);
        setSelectedActivities(prev => [...prev, desc]);
>>>>>>> origin/main
      }
    }
    setNewService('');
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

<<<<<<< HEAD
    // Validace
    if (selectedActivities.length === 0) {
      showModal({ title: 'Chybí údaje', message: 'Vyberte alespoň jednu oblast podnikání ze seznamu, nebo doplňte vlastní.', type: 'error' });
=======
    if (selectedActivities.length === 0) {
      showModal({ title: 'Chybí údaje', message: 'Vyberte alespoň jednu oblast podnikání.', type: 'error' });
>>>>>>> origin/main
      return;
    }

    setLoading(true);
    try {
      await api.post('/company/setup', {
        ...form,
        main_services: selectedActivities,
        activities: activities,
        selected_activities: selectedActivities
      });

      showModal({ title: 'Uloženo', message: 'Změny byly úspěšně uloženy.', type: 'success' });
      fetchContext();
    } catch (err) {
      showModal({ title: 'Chyba', message: 'Chyba při ukládání nastavení.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    showModal({
      title: 'Zcela resetovat aplikaci?',
      message: 'FATALNÍ AKCE: Opravdu chcete smazat kontext firmy, identitu a AI Master Prompt? Aplikace se vrátí do stavu ARES iniciace.',
      type: 'confirm',
      confirmText: 'Smazat vše',
      onConfirm: async () => {
        try {
          await api.delete('/company/reset');
          showModal({
            title: 'Smazáno',
            message: 'Kontext kompletně vymazán. Nyní budete přesměrováni.',
            type: 'success',
            onConfirm: () => { window.location.href = '/setup'; }
          });
        } catch (err) {
          showModal({ title: 'Chyba', message: 'Chyba při mazání.', type: 'error' });
        }
      }
    });
  }

  return (
    <div className="card">
      <h1>Nastavení profilu</h1>
      <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
        Ruční úprava firemních údajů. Změny se projeví u AI asistenta automaticky na pozadí.
      </p>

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

        <div className="form-group" style={{ marginBottom: '2rem', padding: '1rem', background: '#fff', borderRadius: '8px', border: '1px solid #3b82f6' }}>
          <label style={{ fontWeight: 600, color: '#1e40af' }}>🏦 Bankovní účet (pro faktury)</label>
          <input
            type="text"
            value={form.bank_account}
            onChange={e => setForm({ ...form, bank_account: e.target.value })}
            placeholder="např. 123456789/0100"
            style={{ marginTop: '0.5rem' }}
          />
          <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.25rem' }}>Toto číslo se bude automaticky vkládat na vaše generované faktury.</p>
        </div>

        <div className="form-group">
          <label>Režim DPH</label>
          <select value={form.vat_regime} onChange={e => setForm({ ...form, vat_regime: e.target.value })}>
            <option>Neplátce</option>
            <option>Plátce DPH</option>
            <option>Identifikovaná osoba</option>
          </select>
        </div>

        <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1.5rem', marginBottom: '1.5rem' }}>
          <h4 style={{ marginBottom: '1rem' }}>Oblasti podnikání (ARES)</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {/* ARES aktivity */}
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
                    type="button"
                    onClick={() => {
                      setActivities(prev => prev.filter(a => a.code !== act.code));
                      setSelectedActivities(prev => prev.filter(s => s !== act.description));
                    }}
                    style={{ padding: '4px 8px', background: 'transparent', color: '#ef4444', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}
                    title="Odebrat"
                  >
                    &times;
                  </button>
                )}
              </div>
            ))}

            {/* Vlastní aktivity */}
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
                  type="button"
                  onClick={() => handleRemoveCustomActivity(act)}
                  style={{ padding: '4px 8px', background: 'transparent', color: '#ef4444', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}
                  title="Odebrat"
                >
                  &times;
                </button>
              </div>
            ))}
          </div>
<<<<<<< HEAD
        </div>

        <div className="form-group" style={{ position: 'relative' }}>
          <label>Přidat vlastní službu / Upřesnění</label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="text"
              value={newService}
              onChange={e => setNewService(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddCustomActivity()}
              placeholder="např. Programování webů..."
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
          {!searching && newService.length >= 3 && suggestions.length === 0 && (
            <div style={{ marginTop: '0.5rem', color: '#ef4444', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span>⚠️</span> Tato činnost v CZ-NACE neexistuje nebo je příliš specifická. Zkuste jiný název.
            </div>
          )}
=======
>>>>>>> origin/main
        </div>

        <div className="form-group" style={{ position: 'relative' }}>
          <label>Přidat vlastní službu / Upřesnění</label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="text"
              value={newService}
              onChange={e => setNewService(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddCustomActivity()}
              placeholder="např. Programování webů..."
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

        <button type="submit" disabled={loading} style={{ marginTop: '1.5rem', width: '100%' }}>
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
