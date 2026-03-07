import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api';
import { useModal } from '../components/ModalContext';

interface InvoiceItem {
  description: string;
  quantity: number;
  unit_price: number;
}

interface AresResult {
  ico: string;
  name: string;
  address?: string;
  dic?: string;
}

const DUE_DATE_PRESETS = [
  { label: '14 dní', days: 14 },
  { label: '30 dní', days: 30 },
  { label: '60 dní', days: 60 },
  { label: '90 dní', days: 90 },
];

function addDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

const Invoices = () => {
  const location = useLocation();
  const [clientName, setClientName] = useState('');
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [dueDate, setDueDate] = useState('');
  const [saving, setSaving] = useState(false);
  const { showModal } = useModal();
  const [generatedPdf, setGeneratedPdf] = useState<string | null>(null);

  // Autocomplete state
  const [historicalClients, setHistoricalClients] = useState<string[]>([]);
  const [filteredClients, setFilteredClients] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // ARES verification state
  const [aresLoading, setAresLoading] = useState(false);
  const [aresResult, setAresResult] = useState<AresResult | null>(null);
  const [aresError, setAresError] = useState<string | null>(null);
  const [clientIco, setClientIco] = useState('');
  const [clientAddress, setClientAddress] = useState('');

  // Fetch historical clients on mount
  useEffect(() => {
    const fetchClients = async () => {
      try {
        const res = await api.get('/invoices/clients');
        setHistoricalClients(res.data || []);
      } catch (err) {
        console.error('Failed to fetch historical clients', err);
      }
    };
    fetchClients();
  }, []);

  // Load draft from navigation state OR localStorage if available
  useEffect(() => {
    let draft = null;
    if (location.state && location.state.draft) {
      draft = location.state.draft;
    } else {
      const storedDraft = localStorage.getItem('invoice_draft');
      if (storedDraft) {
        try {
          draft = JSON.parse(storedDraft);
          localStorage.removeItem('invoice_draft');
        } catch (e) {
          console.error('Invalid invoice draft', e);
        }
      }
    }

    if (draft) {
      setClientName(draft.client_name || '');
      setItems(draft.items || []);
      setDueDate(draft.due_date || '');
    }
  }, [location.state]);

  // Handle client name change and filtering
  const handleClientNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setClientName(value);
    setAresResult(null);
    setAresError(null);
    setClientIco('');
    setClientAddress('');

    if (value.length >= 1) {
      const filtered = historicalClients.filter(c =>
        c.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredClients(filtered);
      setShowSuggestions(true);
    } else {
      setFilteredClients([]);
      setShowSuggestions(false);
    }
  };

  const selectClient = (name: string) => {
    setClientName(name);
    setShowSuggestions(false);
  };

  // ARES verification
  const handleAresVerify = async () => {
    const query = clientName.trim();
    if (!query) return;

    setAresLoading(true);
    setAresResult(null);
    setAresError(null);

    try {
      // ARES REST API – vyhledání podle IČO nebo názvu
      // IČO = řetězec čísel (6-8 číslic), jinak hledáme podle názvu
      const isIco = /^\d{6,8}$/.test(query);
      let url: string;

      if (isIco) {
        // přímé vyhledání podle IČO
        url = `https://ares.gov.cz/ekonomicke-subjekty-v-be/rest/ekonomicke-subjekty/${encodeURIComponent(query)}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('Subjekt nenalezen');
        const data = await res.json();
        setAresResult({
          ico: data.ico,
          name: data.obchodniJmeno,
          address: data.sidlo?.textovaAdresa,
          dic: data.dic || undefined,
        });
        setClientName(data.obchodniJmeno);
        setClientIco(data.ico || '');
        setClientAddress(data.sidlo?.textovaAdresa || '');
      } else {
        // vyhledání podle názvu
        url = `https://ares.gov.cz/ekonomicke-subjekty-v-be/rest/ekonomicke-subjekty/vyhledat`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ obchodniJmeno: query, pocet: 1 }),
        });
        if (!res.ok) throw new Error('Chyba při vyhledávání');
        const data = await res.json();
        const first = data.ekonomickeSubjekty?.[0];
        if (!first) throw new Error('Subjekt nenalezen');
        setAresResult({
          ico: first.ico,
          name: first.obchodniJmeno,
          address: first.sidlo?.textovaAdresa,
          dic: first.dic || undefined,
        });
        setClientName(first.obchodniJmeno);
        setClientIco(first.ico || '');
        setClientAddress(first.sidlo?.textovaAdresa || '');
      }
    } catch (err: any) {
      setAresError(err.message || 'Nepodařilo se ověřit v ARES');
    } finally {
      setAresLoading(false);
    }
  };

  const handleAddItem = () => {
    setItems([...items, { description: '', quantity: 1, unit_price: 0 }]);
  };

  const handleItemChange = (index: number, field: keyof InvoiceItem, value: any) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (items.length === 0) {
      showModal({ title: 'Chybí položky', message: 'Pro vygenerování faktury musí být zadána alespoň 1 položka.', type: 'error' });
      return;
    }

    setSaving(true);

    // Pokud firma ještě nebyla ověřena přes ARES, ověříme ji automaticky
    let verifiedClient = aresResult;
    if (!verifiedClient && clientName.trim()) {
      setAresError(null);
      try {
        const query = clientName.trim();
        const isIco = /^\d{6,8}$/.test(query);
        let fetched: AresResult;

        if (isIco) {
          const res = await fetch(
            `https://ares.gov.cz/ekonomicke-subjekty-v-be/rest/ekonomicke-subjekty/${encodeURIComponent(query)}`
          );
          if (!res.ok) throw new Error('Subjekt nenalezen v ARES');
          const data = await res.json();
          fetched = { ico: data.ico, name: data.obchodniJmeno, address: data.sidlo?.textovaAdresa, dic: data.dic || undefined };
        } else {
          const res = await fetch(
            'https://ares.gov.cz/ekonomicke-subjekty-v-be/rest/ekonomicke-subjekty/vyhledat',
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ obchodniJmeno: query, pocet: 1 }),
            }
          );
          if (!res.ok) throw new Error('Chyba při vyhledávání v ARES');
          const data = await res.json();
          const first = data.ekonomickeSubjekty?.[0];
          if (!first) throw new Error('Odběratel nenalezen v ARES. Zkontrolujte jméno nebo IČO.');
          fetched = { ico: first.ico, name: first.obchodniJmeno, address: first.sidlo?.textovaAdresa, dic: first.dic || undefined };
        }

        setAresResult(fetched);
        verifiedClient = fetched;
      } catch (err: any) {
        const msg = err.message || 'Nepodařilo se ověřit odběratele v ARES';
        setAresError(msg);
        showModal({ title: 'Ověření odběratele selhalo', message: msg, type: 'error' });
        setSaving(false);
        return;
      }
    }

    try {
      const payload = {
        client_name: verifiedClient?.name ?? clientName,
        client_ico: verifiedClient?.ico ?? null,
        client_address: verifiedClient?.address ?? null,
        client_dic: verifiedClient?.dic ?? null,
        items,
        due_date: dueDate,
      };
      const res = await api.post('/invoices/save-final', payload);
      setGeneratedPdf(res.data.pdf_url);
      showModal({ title: 'Úspěch', message: 'Faktura byla vygenerována a uložena.', type: 'success' });
    } catch (err) {
      showModal({ title: 'Chyba', message: 'Nepodařilo se uložit fakturu.', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const totalAmount = items.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0);

  return (
    <div className="card">
      <h1>📑 Příprava faktury</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
        Zkontrolujte a upravte údaje před vygenerováním finálního PDF.
      </p>

      <form onSubmit={handleSave} className="invoice-form">
        {/* ── Odběratel ── */}
        <div className="form-group" style={{ position: 'relative' }}>
          <label>Odběratel</label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="text"
              value={clientName}
              onChange={handleClientNameChange}
              onFocus={() => {
                if (clientName.length >= 1 && filteredClients.length > 0) setShowSuggestions(true);
              }}
              onBlur={() => {
                setTimeout(() => setShowSuggestions(false), 200);
              }}
              placeholder="Jméno, název firmy nebo IČ"
              required
              autoComplete="off"
              style={{ flex: 1 }}
            />
            <button
              type="button"
              className="btn-secondary"
              onClick={handleAresVerify}
              disabled={aresLoading || !clientName.trim()}
              style={{ whiteSpace: 'nowrap', padding: '0 1rem' }}
            >
              {aresLoading ? '⏳ Ověřuji…' : '🔍 Ověřit'}
            </button>
          </div>

          {/* Autocomplete Suggestions */}
          {showSuggestions && filteredClients.length > 0 && (
            <div style={{
              position: 'absolute', top: '100%', left: 0, right: 0,
              background: 'white', border: '1px solid #e2e8f0', borderRadius: '4px',
              boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', zIndex: 50, marginTop: '2px',
              maxHeight: '200px', overflowY: 'auto'
            }}>
              {filteredClients.map((client, idx) => (
                <div
                  key={idx}
                  onClick={() => selectClient(client)}
                  style={{ padding: '0.75rem', cursor: 'pointer', borderBottom: '1px solid #f1f5f9', fontSize: '0.95rem' }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'white')}
                >
                  {client}
                </div>
              ))}
            </div>
          )}

          {/* ARES result / error */}
          {aresResult && (
            <div style={{
              marginTop: '0.5rem', padding: '0.75rem 1rem',
              background: '#f0fdf4', border: '1px solid #86efac',
              borderRadius: '6px', fontSize: '0.9rem', color: '#166534'
            }}>
              ✅ <strong>{aresResult.name}</strong> · IČO: {aresResult.ico}
              {aresResult.address && <span style={{ color: '#4b7a5e' }}> · {aresResult.address}</span>}
            </div>
          )}
          {aresError && (
            <div style={{
              marginTop: '0.5rem', padding: '0.75rem 1rem',
              background: '#fef2f2', border: '1px solid #fca5a5',
              borderRadius: '6px', fontSize: '0.9rem', color: '#991b1b'
            }}>
              ❌ {aresError}
            </div>
          )}
        </div>

        {/* ── Datum splatnosti ── */}
        <div className="form-group">
          <label>Datum splatnosti</label>
          {/* Přednastavené zkratky */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
            {DUE_DATE_PRESETS.map(preset => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setDueDate(addDays(preset.days))}
                style={{
                  padding: '0.25rem 0.75rem',
                  borderRadius: '999px',
                  border: '1px solid var(--border-color)',
                  background: dueDate === addDays(preset.days) ? 'var(--primary-color)' : 'transparent',
                  color: dueDate === addDays(preset.days) ? 'white' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: 500,
                  transition: 'all 0.15s',
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <input
            type="date"
            value={dueDate}
            onChange={e => setDueDate(e.target.value)}
            required
          />
        </div>

        {/* ── Položky faktury ── */}
        <div className="items-section" style={{ margin: '2rem 0' }}>
          <h3>Položky faktury</h3>
          {items.length === 0 && (
            <p style={{ color: '#ef4444', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
              ⚠️ Přidejte alespoň jednu položku pro vygenerování faktury.
            </p>
          )}
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ textAlign: 'left', padding: '0.5rem' }}>Popis</th>
                <th style={{ textAlign: 'right', padding: '0.5rem', width: '80px' }}>Mn.</th>
                <th style={{ textAlign: 'right', padding: '0.5rem', width: '120px' }}>Cena/j</th>
                <th style={{ textAlign: 'right', padding: '0.5rem', width: '120px' }}>Celkem</th>
                <th style={{ width: '40px' }}></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr key={idx} style={{ background: idx % 2 === 0 ? '#f8fafc' : 'white' }}>
                  <td style={{ padding: '0.5rem', border: '1px solid var(--border-color)' }}>
                    <input
                      type="text"
                      value={item.description}
                      onChange={e => handleItemChange(idx, 'description', e.target.value)}
                      style={{ width: '100%', border: '1px solid #e2e8f0', borderRadius: '4px', background: '#f8fafc', padding: '0.25rem 0.5rem' }}
                    />
                  </td>
                  <td style={{ padding: '0.5rem', border: '1px solid var(--border-color)' }}>
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={e => handleItemChange(idx, 'quantity', parseFloat(e.target.value))}
                      style={{ width: '100%', textAlign: 'right', border: '1px solid #e2e8f0', borderRadius: '4px', background: '#f8fafc', padding: '0.25rem 0.5rem' }}
                    />
                  </td>
                  <td style={{ padding: '0.5rem', border: '1px solid var(--border-color)' }}>
                    <input
                      type="number"
                      value={item.unit_price}
                      onChange={e => handleItemChange(idx, 'unit_price', parseFloat(e.target.value))}
                      style={{ width: '100%', textAlign: 'right', border: '1px solid #e2e8f0', borderRadius: '4px', background: '#f8fafc', padding: '0.25rem 0.5rem' }}
                    />
                  </td>
                  <td style={{ textAlign: 'right', padding: '0.5rem', border: '1px solid var(--border-color)', fontWeight: 600 }}>
                    {(item.quantity * item.unit_price).toLocaleString()} Kč
                  </td>
                  <td style={{ textAlign: 'center', border: '1px solid var(--border-color)' }}>
                    <button type="button" onClick={() => handleRemoveItem(idx)} style={{ background: 'none', color: '#ef4444', border: 'none', padding: 0, fontSize: '1.1rem', lineHeight: 1 }}>×</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button type="button" onClick={handleAddItem} className="btn-secondary" style={{ marginTop: '1rem', fontSize: '0.9rem' }}>
            + Přidat položku
          </button>
        </div>

        <div style={{ textAlign: 'right', marginBottom: '2rem', fontSize: '1.2rem', fontWeight: 'bold' }}>
          Celkem k úhradě: {totalAmount.toLocaleString()} Kč
        </div>

        <button type="submit" className="btn-primary" disabled={saving} style={{ width: '100%', padding: '1rem' }}>
          {saving ? 'Ukládám...' : 'Uložit a vygenerovat PDF ✨'}
        </button>
      </form>

      {generatedPdf && (
        <div className="result-box" style={{ marginTop: '2rem' }}>
          <h3>Faktura je připravena!</h3>
          <a href={`http://localhost:8001${generatedPdf}`} target="_blank" rel="noreferrer" className="btn-link">
            📄 Otevřít finální PDF
          </a>
        </div>
      )}
    </div>
  );
};

export default Invoices;
