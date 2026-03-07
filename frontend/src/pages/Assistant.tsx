import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import api from '../api';
import { useModal } from '../components/ModalContext';

interface Message {
    role: 'user' | 'assistant';
    content: string;
    action?: {
        type: string;
        data: any;
    };
}

const MODEL_SEQUENCE = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash', 'gemini-2.0-flash-lite', 'gemini-flash-latest', 'gemini-flash-lite-latest'];

const GuideContent = () => (
    <div style={{ fontSize: '0.95rem', lineHeight: '1.6', color: 'var(--text-main)', textAlign: 'left', paddingRight: '0.5rem' }}>
        <h4 style={{ margin: '0 0 0.5rem', color: 'var(--primary-color)' }}>Daně:</h4>
        <ul style={{ paddingLeft: '1.5rem', marginBottom: '1rem', marginTop: 0 }}>
            <li>Vysvětlím ti pravidla DPH, daně z příjmu, kontrolního hlášení a dalších daní.</li>
            <li>Pomohu posoudit daňovou uznatelnost nákladů.</li>
            <li>Upozorním tě na důležité termíny a povinnosti pro OSVČ.</li>
            <li>Poradím s volbou mezi paušálními a skutečnými výdaji.</li>
        </ul>

        <h4 style={{ margin: '0 0 0.5rem', color: 'var(--primary-color)' }}>Účetnictví a evidence:</h4>
        <ul style={{ paddingLeft: '1.5rem', marginBottom: '1rem', marginTop: 0 }}>
            <li>Pomohu s evidencí příjmů a výdajů.</li>
            <li>Kategorizuji transakce a analyzuji bankovní exporty.</li>
            <li>Vysvětlím účetní pojmy a pomohu s cashflow analýzou.</li>
        </ul>

        <h4 style={{ margin: '0 0 0.5rem', color: 'var(--primary-color)' }}>Fakturace:</h4>
        <ul style={{ paddingLeft: '1.5rem', marginBottom: '1rem', marginTop: 0 }}>
            <li>Mohu ti pomoci generovat faktury a kontrolovat jejich správnost (včetně DPH požadavků).</li>
            <li>Připravím text e-mailu pro klienta.</li>
        </ul>

        <h4 style={{ margin: '0 0 0.5rem', color: 'var(--primary-color)' }}>Podnikatelský backoffice:</h4>
        <ul style={{ paddingLeft: '1.5rem', marginBottom: '1rem', marginTop: 0 }}>
            <li>Pomohu s vytvářením jednoduchých smluv (např. NDA, smlouva o dílo).</li>
            <li>Připravím nabídky a cenové kalkulace pro klienty.</li>
        </ul>

        <h4 style={{ margin: '0 0 0.5rem', color: 'var(--primary-color)' }}>Podnikatelská analytika:</h4>
        <ul style={{ paddingLeft: '1.5rem', marginBottom: '1rem', marginTop: 0 }}>
            <li>Pomohu odhadnout cenu zakázky, analyzovat historické projekty a sledovat rentabilitu.</li>
            <li>Mohu ti dát doporučení ohledně cenotvorby.</li>
        </ul>

        <p style={{ background: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0', marginTop: '1.5rem', fontWeight: 500 }}>
            Jsem tu, abych ti poskytoval praktické, strukturované a srozumitelné rady a navigoval tě k efektivním nástrojům v rámci naší aplikace.
        </p>
    </div>
);

export default function Assistant() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [lastUserMessage, setLastUserMessage] = useState<string | null>(null);
    const [currentModel, setCurrentModel] = useState(MODEL_SEQUENCE[0]);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const { showModal } = useModal();
    const navigate = useNavigate();

    const handleAction = (action: any) => {
        if (action.type === 'REDIRECT') {
            if (action.data.metadata) {
                localStorage.setItem('tax_check_metadata', JSON.stringify(action.data.metadata));
            }
            navigate(action.data.path);
        } else if (action.type === 'DRAFT_INVOICE') {
            localStorage.setItem('invoice_draft', JSON.stringify(action.data));
            navigate('/invoices');
        } else if (action.type === 'RETRY' && lastUserMessage) {
            const nextModel = action.data?.smaller_model
                ? MODEL_SEQUENCE[Math.min(MODEL_SEQUENCE.indexOf(currentModel) + 1, MODEL_SEQUENCE.length - 1)]
                : currentModel;

            setCurrentModel(nextModel);
            handleSubmit(null, lastUserMessage, nextModel);
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const res = await api.get('/chat/history');
                if (res.data && res.data.messages) {
                    setMessages(res.data.messages);
                }
            } catch (err) {
                console.error("Failed to load chat history", err);
            }
        };
        fetchHistory();
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSubmit = async (e: React.FormEvent | null, retryMsg?: string, targetModel?: string) => {
        if (e) e.preventDefault();

        const userMsg = retryMsg || input.trim();
        if (!userMsg || loading) return;

        if (!retryMsg) setInput('');
        setLastUserMessage(userMsg);

        // Add to messages if not retry OR if it's the second retry with a different model
        // but for simplicity, let's just always add a "system" notification if it's a model switch
        if (!retryMsg) {
            setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        } else if (targetModel) {
            setMessages(prev => [...prev, { role: 'assistant', content: `*Zkouším dotaz znovu s modelem ${targetModel}...*` }]);
        }

        setLoading(true);

        try {
            // Pass the previous history
            const res = await api.post('/chat/message', {
                message: userMsg,
                history: messages.map(m => ({ role: m.role, content: m.content })),
                model: targetModel
            });

            const data = res.data;
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: data.reply,
                action: data.action
            }]);
        } catch (err) {
            console.error(err);
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: 'Chyba: Nepodařilo se spojit s asistentem. AI služba je možná dočasně nedostupná.',
                action: { type: 'RETRY', data: { label: 'Zkusit znovu' } }
            }]);
        } finally {
            setLoading(false);
        }
    };

    const handleClearHistory = async () => {
        try {
            await api.delete('/chat/history');
            setMessages([]);
            setLastUserMessage(null);
        } catch (error) {
            console.error("Failed to clear history", error);
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 4rem)', background: '#ffffff', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', overflow: 'hidden' }}>

            {/* Hlavička Dashboardu */}
            {/* Hlavička Dashboardu */}
            <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border-color)', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ margin: 0, fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span>💬</span> Asistent
                    </h1>
                    <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        Řekněte asistentovi, co potřebujete – fakturu, zaúčtovat výdaj, nebo zeptejte se na daně.
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {messages.length > 0 && (
                        <button
                            onClick={handleClearHistory}
                            style={{ background: 'transparent', border: '1px solid var(--border-color)', borderRadius: '8px', cursor: 'pointer', fontSize: '1.2rem', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', transition: 'all 0.2s', fontWeight: 500 }}
                            title="Smazat historii konverzace"
                            onMouseOver={e => { e.currentTarget.style.background = '#fee2e2'; e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.borderColor = '#fca5a5'; }}
                            onMouseOut={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.borderColor = 'var(--border-color)'; }}
                        >
                            <span>🗑️</span>
                        </button>
                    )}
                    <button
                        onClick={() => showModal({ title: 'Co asistent umí?', message: <GuideContent />, type: 'info', confirmText: 'Rozumím', maxWidth: '700px' })}
                        style={{ background: 'transparent', border: '1px solid var(--border-color)', borderRadius: '8px', cursor: 'pointer', fontSize: '1.2rem', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', transition: 'all 0.2s', fontWeight: 500 }}
                        title="Návod, co asistent umí"
                        onMouseOver={e => { e.currentTarget.style.background = 'white'; e.currentTarget.style.color = 'var(--text-main)'; e.currentTarget.style.borderColor = '#cbd5e1'; }}
                        onMouseOut={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.borderColor = 'var(--border-color)'; }}
                    >
                        <span>📖</span>
                    </button>
                </div>
            </div>

            {/* Chat Area */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {messages.map((msg, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                        <div style={{
                            maxWidth: '75%',
                            padding: '1rem 1.25rem',
                            borderRadius: '12px',
                            backgroundColor: msg.role === 'user' ? 'var(--primary-color)' : '#f1f5f9',
                            color: msg.role === 'user' ? 'white' : 'var(--text-main)',
                            borderBottomRightRadius: msg.role === 'user' ? '2px' : '12px',
                            borderBottomLeftRadius: msg.role === 'assistant' ? '2px' : '12px',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                        }}>
                            <div style={{ lineHeight: '1.5' }}>
                                <ReactMarkdown components={{
                                    p: ({ node, ...props }) => <p style={{ margin: 0, padding: 0 }} {...props} />,
                                    ul: ({ node, ...props }) => <ul style={{ margin: '0.5rem 0', paddingLeft: '1.5rem' }} {...props} />,
                                    li: ({ node, ...props }) => <li style={{ margin: '0.25rem 0' }} {...props} />
                                }}>
                                    {msg.content}
                                </ReactMarkdown>
                            </div>

                            {/* Akční tlačítka */}
                            {msg.action && (
                                <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(0,0,0,0.1)' }}>
                                    {msg.action.type === 'RETRY' ? (
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                            <button
                                                onClick={() => handleAction(msg.action!)}
                                                style={{
                                                    background: 'white',
                                                    border: '1px solid var(--primary-color)',
                                                    color: 'var(--primary-color)',
                                                    padding: '0.4rem 0.8rem',
                                                    borderRadius: '6px',
                                                    fontSize: '0.9rem',
                                                    fontWeight: '500',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                🔄 Zkusit znovu ({currentModel})
                                            </button>
                                            {MODEL_SEQUENCE.indexOf(currentModel) < MODEL_SEQUENCE.length - 1 && (
                                                <button
                                                    onClick={() => handleAction({ ...msg.action!, data: { ...msg.action!.data, smaller_model: true } })}
                                                    style={{
                                                        background: 'white',
                                                        border: '1px solid #64748b',
                                                        color: '#64748b',
                                                        padding: '0.4rem 0.8rem',
                                                        borderRadius: '6px',
                                                        fontSize: '0.9rem',
                                                        fontWeight: '500',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    ⚡ Přepnout na nižší model ({MODEL_SEQUENCE[MODEL_SEQUENCE.indexOf(currentModel) + 1]})
                                                </button>
                                            )}
                                        </div>
                                    ) : msg.action.type === 'PDF_LINK' ? (
                                        <a
                                            href={`http://localhost:8001${msg.action.data.url}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            style={{
                                                display: 'inline-block',
                                                background: 'white',
                                                border: '1px solid var(--primary-color)',
                                                color: 'var(--primary-color)',
                                                padding: '0.5rem 1rem',
                                                borderRadius: '6px',
                                                textDecoration: 'none',
                                                fontWeight: '500',
                                                transition: 'all 0.2s'
                                            }}
                                            onMouseOver={e => { e.currentTarget.style.background = 'var(--primary-color)'; e.currentTarget.style.color = 'white'; }}
                                            onMouseOut={e => { e.currentTarget.style.background = 'white'; e.currentTarget.style.color = 'var(--primary-color)'; }}
                                        >
                                            📄 Otevřít fakturu ({msg.action.data.title || 'PDF'})
                                        </a>
                                    ) : (
                                        <button
                                            onClick={() => handleAction(msg.action)}
                                            style={{
                                                background: 'white',
                                                border: '1px solid var(--primary-color)',
                                                color: 'var(--primary-color)',
                                                padding: '0.5rem 1rem',
                                                borderRadius: '6px',
                                                fontWeight: '500',
                                                cursor: 'pointer',
                                                transition: 'all 0.2s'
                                            }}
                                            onMouseOver={e => { e.currentTarget.style.background = 'var(--primary-color)'; e.currentTarget.style.color = 'white'; }}
                                            onMouseOut={e => { e.currentTarget.style.background = 'white'; e.currentTarget.style.color = 'var(--primary-color)'; }}
                                        >
                                            ⚡ {msg.action?.data?.label || 'Otevřít nástroj'}
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                {loading && (
                    <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                        <div style={{ padding: '1rem', borderRadius: '12px', backgroundColor: '#f1f5f9' }}>
                            <div className="loader" style={{ borderColor: 'rgba(0,0,0,0.1)', borderTopColor: 'var(--primary-color)' }}></div>
                            <span style={{ color: 'var(--text-secondary)', marginLeft: '0.5rem' }}>Asistent přemýšlí...</span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border-color)', background: '#f8fafc' }}>
                <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '1rem' }}>
                    <input
                        type="text"
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        disabled={loading}
                        placeholder="Cokoliv potřebujete s podnikáním..."
                        style={{ flex: 1, padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '1.05rem' }}
                    />
                    <button
                        type="submit"
                        disabled={loading || !input.trim()}
                        style={{ padding: '0 2rem', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                        {loading ? 'Zpracovávám...' : 'Odeslat'}
                    </button>
                </form>
            </div>
        </div>
    );
}
