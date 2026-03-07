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
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/dashboard/stats');
                setStats(res.data);
            } catch (err) {
                console.error("Failed to fetch dashboard stats", err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return <div className="loader-container"><div className="loader"></div></div>;
    if (!stats) return <div>Chyba při načítání dat dashboardu.</div>;

    return (
        <div className="dashboard-container">
            <header className="page-header">
                <h1>📊 Hlavní pult</h1>
                <p>Přehled vašeho podnikání v reálném čase</p>
            </header>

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
                                            <a href={inv.pdf_url} target="_blank" rel="noopener noreferrer" className="btn-small">PDF</a>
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
