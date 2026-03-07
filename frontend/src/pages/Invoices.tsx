import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api';
import { useModal } from '../components/ModalContext';

interface InvoiceItem {
  description: string;
  quantity: number;
  unit_price: number;
}

const Invoices = () => {
  const location = useLocation();
  const [clientName, setClientName] = useState('');
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [dueDate, setDueDate] = useState('');
  const [emailDraft, setEmailDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const { showModal } = useModal();
  const [generatedPdf, setGeneratedPdf] = useState<string | null>(null);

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
          console.error("Invalid invoice draft", e);
        }
      }
    }

    if (draft) {
      setClientName(draft.client_name || '');
      setItems(draft.items || []);
      setDueDate(draft.due_date || '');
      setEmailDraft(draft.email_draft || '');
    }
  }, [location.state]);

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
    setSaving(true);
    try {
      // Logic for saving and generating final PDF
      const payload = {
        client_name: clientName,
        items,
        due_date: dueDate,
        email_draft: emailDraft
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
        <div className="form-group">
          <label>Odběratel</label>
          <input
            type="text"
            value={clientName}
            onChange={e => setClientName(e.target.value)}
            placeholder="Jméno nebo název firmy"
            required
          />
        </div>

        <div className="form-group">
          <label>Datum splatnosti</label>
          <input
            type="date"
            value={dueDate}
            onChange={e => setDueDate(e.target.value)}
            required
          />
        </div>

        <div className="items-section" style={{ margin: '2rem 0' }}>
          <h3>Položky faktury</h3>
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
                <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '0.5rem' }}>
                    <input
                      type="text"
                      value={item.description}
                      onChange={e => handleItemChange(idx, 'description', e.target.value)}
                      style={{ width: '100%', border: 'none', background: 'transparent' }}
                    />
                  </td>
                  <td style={{ padding: '0.5rem' }}>
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={e => handleItemChange(idx, 'quantity', parseFloat(e.target.value))}
                      style={{ width: '100%', textAlign: 'right', border: 'none', background: 'transparent' }}
                    />
                  </td>
                  <td style={{ padding: '0.5rem' }}>
                    <input
                      type="number"
                      value={item.unit_price}
                      onChange={e => handleItemChange(idx, 'unit_price', parseFloat(e.target.value))}
                      style={{ width: '100%', textAlign: 'right', border: 'none', background: 'transparent' }}
                    />
                  </td>
                  <td style={{ textAlign: 'right', padding: '0.5rem' }}>
                    {(item.quantity * item.unit_price).toLocaleString()} Kč
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button type="button" onClick={() => handleRemoveItem(idx)} style={{ background: 'none', color: '#ef4444', border: 'none', padding: 0 }}>×</button>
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

        <div className="form-group">
          <label>Návrh e-mailu</label>
          <textarea
            rows={5}
            value={emailDraft}
            onChange={e => setEmailDraft(e.target.value)}
            placeholder="Text e-mailu pro klienta..."
          />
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
