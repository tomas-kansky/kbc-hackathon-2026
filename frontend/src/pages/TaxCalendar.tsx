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
                const apiDeadlines = res.data || [];

                // Přidání statických událostí pro prezentaci
                const staticEvents: Deadline[] = [
                    {
                        title: 'Kontrolní hlášení',
                        date: '2026-03-25',
                        description: 'Pravidelné kontrolní hlášení k DPH',
                        type: 'tax'
                    },
                    {
                        title: 'Přiznání k DPH',
                        date: '2026-03-25',
                        description: 'Měsíční přiznání k dani z přidané hodnoty',
                        type: 'tax'
                    }
                ];

                // Sjednotíme a seřadíme podle data
                const allDeadlines = [...staticEvents, ...apiDeadlines].sort(
                    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
                );

                setDeadlines(allDeadlines);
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
        <div className="card">
            <h1>📅 Kalendář</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                Hlídač termínů pro vaše podnikání
            </p>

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
        </div>
    );
};

export default TaxCalendar;
