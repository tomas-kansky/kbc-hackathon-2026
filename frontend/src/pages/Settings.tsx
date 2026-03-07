import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useModal } from '../components/ModalContext';

const Settings = () => {
  const [form, setForm] = useState({
    ico: '',
    company_name: '',
    address: '',
    vat_regime: 'Neplátce',
    main_services: '',
    bank_account: ''
  });

  const [activities, setActivities] = useState<any[]>([]);
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);

  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { showModal } = useModal();

  useEffect(() => {
    fetchContext();
  }, []);

  const fetchContext = async () => {
    try {
      const res = await api.get('/company/context');
      if (res.data) {
        setActivities(res.data.activities || []);
        setSelectedActivities(res.data.selected_activities || []);

        // Z main_services odstraníme ty texty, které pochází ze selectedActivities
        // Tím uživateli v textu zůstanou jen ty "Další služby", co si psal sám.
        let customServices = res.data.main_services || [];
        if (res.data.selected_activities) {
          customServices = customServices.filter((s: string) => !res.data.selected_activities.includes(s));
        }

        setForm({
          ico: res.data.ico || '',
          company_name: res.data.company_name || '',
          address: res.data.address || '',
          vat_regime: res.data.vat_regime || 'Neplátce',
          main_services: customServices.join(', '),
          bank_account: res.data.bank_account || ''
        });
      }
    } catch (e) {
      console.error("No profile yet");
    }
  }

  const handleActivityToggle = (desc: string) => {
    setSelectedActivities(prev =>
      prev.includes(desc)
        ? prev.filter(a => a !== desc)
        : [...prev, desc]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validace
    const hasSelectedAres = selectedActivities.length > 0;
    const hasCustomText = form.main_services.trim().length > 0;

    if (!hasSelectedAres && !hasCustomText) {
      showModal({ title: 'Chybí údaje', message: 'Vyberte alespoň jednu oblast podnikání ze seznamu, nebo doplňte vlastní.', type: 'error' });
      return;
    }

    setLoading(true);
    try {
      const customServicesArray = form.main_services.split(',').map(s => s.trim()).filter(s => s);
      const finalServices = [...selectedActivities, ...customServicesArray];

      await api.post('/company/setup', {
        ...form,
        main_services: finalServices,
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

        <div className="form-group">
          <label>Režim DPH</label>
          <select value={form.vat_regime} onChange={e => setForm({ ...form, vat_regime: e.target.value })}>
            <option>Neplátce</option>
            <option>Plátce DPH</option>
            <option>Identifikovaná osoba</option>
          </select>
        </div>

        <div className="form-group">
          <label>Bankovní účet</label>
          <input
            type="text"
            value={form.bank_account}
            onChange={e => setForm({ ...form, bank_account: e.target.value })}
            placeholder="např. 123456789/0100"
          />
        </div>

        {activities.length > 0 && (
          <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1.5rem', marginBottom: '1.5rem' }}>
            <h4 style={{ marginBottom: '1rem' }}>Oblasti podnikání (ARES)</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {activities.map((act) => (
                <label key={act.code} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', cursor: 'pointer', fontWeight: 'normal' }}>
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
              ))}
            </div>
          </div>
        )}

        <div className="form-group">
          <label>Další služby (vlastními slovy, oddělené čárkou)</label>
          <input
            type="text"
            value={form.main_services}
            onChange={e => setForm({ ...form, main_services: e.target.value })}
            placeholder="např. instalatérství..."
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
