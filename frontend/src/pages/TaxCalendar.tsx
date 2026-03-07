import React, { useState, useEffect } from 'react';
import api from '../api';

interface Deadline {
    title: string;
    date: string;
    description: string;
    type: string;
}

const TaxCalendar = () => {
    const [deadlines, setDeadlines] = useState<Deadline[]>([]);

    useEffect(() => {
        const fetchDeadlines = async () => {
            try {
                const res = await api.get('/taxes/deadlines');
                setDeadlines(res.data);
            } catch (err) {
                console.error("Failed to fetch deadlines", err);
            }
        };
        fetchDeadlines();
    }, []);

    const isOverdue = (dateStr: string) => {
        return new Date(dateStr) < new Date();
    };

    return (
        <div className="taxes-page">
            <header className="page-header">
                <h1>📅 Daňový kalendář</h1>
                <p>Hlídač termínů pro vaše podnikání</p>
            </header>

            <section className="card deadlines-section" style={{ maxWidth: '800px', margin: '0 auto' }}>
                <p className="subtitle">Přehled blížících se termínů.</p>

                <div className="deadline-list">
                    {deadlines.length > 0 ? (
                        deadlines.map((d, idx) => (
                            <div key={idx} className={`deadline-item ${isOverdue(d.date) ? 'past' : ''}`}>
                                <div className="deadline-date">
                                    <span className="day">{new Date(d.date).getDate()}</span>
                                    <span className="month">{new Date(d.date).toLocaleString('cs-CZ', { month: 'short' })}</span>
                                </div>
                                <div className="deadline-info">
                                    <h3>{d.title}</h3>
                                    <p>{d.description}</p>
                                    <span className="full-date">{new Date(d.date).toLocaleDateString('cs-CZ')}</span>
                                </div>
                                <div className="deadline-status">
                                    {isOverdue(d.date) ? '✅ Splněno' : '🕒 Blíží se'}
                                </div>
                            </div>
                        ))
                    ) : (
                        <p>Načítám termíny...</p>
                    )}
                </div>
            </section>
        </div>
    );
};

export default TaxCalendar;
