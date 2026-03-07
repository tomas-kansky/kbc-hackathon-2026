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

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 4rem)', background: '#ffffff', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', overflow: 'hidden' }}>

            {/* Hlavička Dashboardu */}
            <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border-color)', background: '#f8fafc' }}>
                <h1 style={{ margin: 0, fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>💬</span> Dashboard
                </h1>
                <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    Řekněte asistentovi, co potřebujete – fakturu, zaúčtovat výdaj, nebo zeptejte se na daně.
                </p>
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
