import React, { useState, useEffect, useRef } from 'react';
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

const Assistant = () => {
    const [messages, setMessages] = useState<Message[]>([
        { role: 'assistant', content: 'Dobrý den! Jsem váš osobní business asistent. Pomohu vám s fakturací, účetnictvím, daněmi a provozem. Co pro vás mohu udělat?' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const { showModal } = useModal();

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const userMsg = input.trim();
        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        setLoading(true);

        try {
            // Pass the previous history (excluding system defaults if necessary, but here we pass all)
            const res = await api.post('/chat/message', {
                message: userMsg,
                history: messages.map(m => ({ role: m.role, content: m.content }))
            });

            const data = res.data;
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: data.reply,
                action: data.action
            }]);
        } catch (err) {
            console.error(err);
            showModal({ title: 'Chyba', message: 'Nepodařilo se spojit s asistentem. Zkuste to znovu.', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 4rem)', background: '#ffffff', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', overflow: 'hidden' }}>

            {/* Hlavička Dashboardu */}
            <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border-color)', background: '#f8fafc' }}>
                <h1 style={{ margin: 0, fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>💬</span> Hlavní pult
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
                            <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>
                                {msg.content}
                            </div>

                            {/* Odkaz na PDF akci pokud agent vrátil PDF link */}
                            {msg.action && msg.action.type === 'PDF_LINK' && (
                                <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(0,0,0,0.1)' }}>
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
};

export default Assistant;
