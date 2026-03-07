import { useState, useEffect } from 'react';
import api from '../api';

interface DashboardStats {
    total_revenue: number;
    invoice_count: number;
    overdue_count: number;
    overdue_amount: number;
    recent_invoices: any[];
}

export default function Dashboard() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [deadlines, setDeadlines] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsRes, deadlinesRes] = await Promise.all([
                    api.get('/dashboard/stats'),
                    api.get('/taxes/deadlines')
                ]);
                setStats(statsRes.data);
                setDeadlines(deadlinesRes.data);
            } catch (err) {
                console.error("Failed to fetch dashboard data", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <div className="loader-container"><div className="loader"></div></div>;
    if (!stats) return <div>Chyba při načítání dat dashboardu.</div>;

    const nextDeadline = deadlines.find(d => new Date(d.date) >= new Date());

    return (
        <div className="card">
            <h1>📊 Dashboard</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                Přehled vašeho podnikání v reálném čase
            </p>
            {nextDeadline && (
                <div className="next-deadline-alert">
                    <div className="alert-icon">🔔</div>
                    <div className="alert-content">
                        <strong>Nejbližší termín:</strong> {nextDeadline.title} už za <strong>{Math.ceil((new Date(nextDeadline.date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} dní</strong> ({new Date(nextDeadline.date).toLocaleDateString('cs-CZ')})
                    </div>
                </div>
            )}

            <div className="stats-grid">
                <div className="stat-card primary">
                    <div className="stat-icon">💰</div>
                    <div className="stat-info">
                        <h3>Celkové tržby</h3>
                        <p className="stat-value">{stats.total_revenue.toLocaleString('cs-CZ')} Kč</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">📄</div>
                    <div className="stat-info">
                        <h3>Počet faktur</h3>
                        <p className="stat-value">{stats.invoice_count}</p>
                    </div>
                </div>

                <div className="stat-card warning">
                    <div className="stat-icon">⚠️</div>
                    <div className="stat-info">
                        <h3>Po splatnosti ({stats.overdue_count})</h3>
                        <p className="stat-value">{stats.overdue_amount.toLocaleString('cs-CZ')} Kč</p>
                    </div>
                </div>
            </div>

            <section className="recent-activity">
                <h2>Poslední aktivita</h2>
                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Klient</th>
                                <th>Vystaveno</th>
                                <th>Splatnost</th>
                                <th>Částka</th>
                                <th>Status</th>
                                <th>Akce</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stats.recent_invoices.length > 0 ? (
                                stats.recent_invoices.map((inv, idx) => (
                                    <tr key={idx}>
                                        <td>{inv.client_name}</td>
                                        <td>{new Date(inv.created_at * 1000).toLocaleDateString('cs-CZ')}</td>
                                        <td>{inv.due_date ? new Date(inv.due_date).toLocaleDateString('cs-CZ') : '–'}</td>
                                        <td className="bold">{inv.total_amount.toLocaleString('cs-CZ')} Kč</td>
                                        <td>
                                            <span className={`status-badge ${inv.status || 'vydaná'}`}>
                                                {inv.status || 'vydaná'}
                                            </span>
                                        </td>
                                        <td>
                                            <a href={`http://localhost:8001${inv.pdf_url}`} target="_blank" rel="noopener noreferrer" className="btn-small">PDF</a>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: 'center', padding: '2rem' }}>
                                        Zatím nebyly vystaveny žádné faktury. Zkuste to s asistentem!
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}
