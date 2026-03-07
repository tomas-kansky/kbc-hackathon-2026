import React, { useState, useEffect } from 'react';
import api from '../api';

const TaxChecker = () => {
    const [desc, setDesc] = useState('');
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);

    useEffect(() => {
        const storedMetadata = localStorage.getItem('tax_check_metadata');
        if (storedMetadata) {
            try {
                const metadata = JSON.parse(storedMetadata);
                setDesc(metadata.description || '');
                setAmount(metadata.amount?.toString() || '');
                // If we have reasoning/is_deductible, show result immediately
                if (metadata.reasoning) {
                    setResult({
                        is_deductible: metadata.is_deductible,
                        reasoning: metadata.reasoning
                    });
                }
                localStorage.removeItem('tax_check_metadata');
            } catch (e) {
                console.error("Invalid tax check metadata", e);
            }
        }
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.post('/taxes/check-expense', { description: desc, amount: parseFloat(amount) || 0 });
            setResult(res.data);
        } catch (err) {
            alert('Chyba při kontrole uznatelnosti.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="taxes-page">
            <header className="page-header">
                <h1>🔍 Daňová uznatelnost</h1>
                <p>Asistent pro posuzování nákladů</p>
            </header>

            <section className="card check-section" style={{ maxWidth: '600px', margin: '0 auto' }}>
                <h2>Rychlá kontrola</h2>
                <p className="subtitle">Zeptejte se, zda je nákup daňově uznatelný.</p>

                <form onSubmit={handleSubmit} className="compact-form">
                    <div className="form-group">
                        <label>Popis nákupu</label>
                        <input
                            type="text"
                            placeholder="např. Macbook Air..."
                            value={desc}
                            onChange={e => setDesc(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Částka (Kč)</label>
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
    );
};

export default TaxChecker;
