import React, { useState } from 'react';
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
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
  const [mainServices, setMainServices] = useState('');

  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const { showModal } = useModal();

  const handleFetchAres = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ico) return;
    setFetchingAres(true);
    try {
      const res = await api.get(`/company/ares/${ico}`);
      setAresData(res.data);
      if (res.data.activities) {
        setActivities(res.data.activities);
        // Defaultně zaškrtneme všechny získané aktivity
        setSelectedActivities(res.data.activities.map((a: any) => a.description));
      }
    } catch (err: any) {
      showModal({ title: 'Chyba ARES', message: err.response?.data?.detail || 'Chyba při načítání dat z ARES. Zkontrolujte IČO.', type: 'error' });
    } finally {
      setFetchingAres(false);
    }
  };

  const handleActivityToggle = (desc: string) => {
    setSelectedActivities(prev =>
      prev.includes(desc)
        ? prev.filter(a => a !== desc)
        : [...prev, desc]
    );
  };

  const handleSaveInit = async () => {
    // Validace: musí mít vybranou aspoň jednu činnost nebo vlastní text
    const hasSelectedAres = selectedActivities.length > 0;
    const hasCustomText = mainServices.trim().length > 0;

    if (!hasSelectedAres && !hasCustomText) {
      showModal({ title: 'Chybí údaje', message: 'Vyberte alespoň jednu oblast podnikání ze seznamu, nebo doplňte vlastní (Další služby).', type: 'error' });
      return;
    }

    setSaving(true);
    try {
      const customServicesArray = mainServices.split(',').map(s => s.trim()).filter(s => s);
      const finalServices = [...selectedActivities, ...customServicesArray];

      const payload = {
        ico: aresData.ico,
        company_name: aresData.company_name,
        address: aresData.address,
<<<<<<< HEAD
<<<<<<< HEAD
        bank_account: bankAccount,
        vat_regime: aresData.dic ? 'Plátce DPH' : 'Neplátce',
=======
        vat_regime: aresData.is_vat_payer ? 'Plátce DPH' : 'Neplátce',
>>>>>>> origin/main
=======
        bank_account: bankAccount,
        vat_regime: aresData.is_vat_payer ? 'Plátce DPH' : 'Neplátce',
>>>>>>> 4e3d94a7e1e720dee269586bd425507161fe3464
        main_services: finalServices,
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
              <p style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                🌐 <a href="https://www.rzp.cz/" target="_blank" rel="noreferrer" style={{ color: 'var(--primary-color)', textDecoration: 'none' }}>Přejít na Živnostenský rejstřík (RZP.cz)</a> nebo navštívit <a href="https://obcan.portal.gov.cz/" target="_blank" rel="noreferrer" style={{ color: 'var(--primary-color)', textDecoration: 'none' }}>Portál občana</a>.
              </p>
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

            {activities.length > 0 ? (
              <div style={{ marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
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
            ) : (
              <p style={{ color: '#f59e0b', marginBottom: '1rem' }}>ARES neobsahoval žádné CZ-NACE záznamy o oborech činnosti.</p>
            )}

            <div className="form-group" style={{ marginTop: '1.5rem' }}>
              <label>Další služby / Upřesnění (volitelné)</label>
              <input
                type="text"
                value={mainServices}
                onChange={e => setMainServices(e.target.value)}
                placeholder="Napište další oblasti vlastními slovy, oddělte čárkou..."
              />
            </div>

            <button onClick={handleSaveInit} disabled={saving} style={{ width: '100%', marginTop: '1rem', padding: '1rem', fontSize: '1.1rem' }}>
              {saving ? 'Ukládám a konfigruji AI pro vaše obory...' : 'Uložit a začít používat aplikaci'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanySetup;
