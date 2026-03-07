import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import CompanySetup from './pages/CompanySetup';
import Dashboard from './pages/Dashboard';
import Assistant from './pages/Assistant';
import Settings from './pages/Settings';
import Invoices from './pages/Invoices';
import TaxCalendar from './pages/TaxCalendar';
import TaxChecker from './pages/TaxChecker';
import Background from './pages/Background';
import { ModalProvider } from './components/ModalContext';
import api from './api';

function App() {

  const [isInitialized, setIsInitialized] = useState<boolean | null>(null);

  useEffect(() => {
    const checkInit = async () => {
      try {
        const res = await api.get('/company/context');
        if (res.data && res.data.ico) {
          setIsInitialized(true);
        } else {
          setIsInitialized(false);
        }
      } catch (e) {
        setIsInitialized(false);
      }
    };
    checkInit();
  }, []);

  // Show a blank or loading state while determining initialization status
  if (isInitialized === null) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><div className="loader"></div></div>;
  }

  return (
    <ModalProvider>
      <Router>
        <div className="layout">
          <aside className="sidebar">
            <h2>Business AI</h2>
            {/* Hlavní navigace nahoře */}
            <nav style={{ flex: 1 }}>
              <ul>
                {!isInitialized && (
                  <li>
                    <NavLink to="/setup" className={({ isActive }) => isActive ? "active" : ""}>
                      1. Iniciace (ARES)
                    </NavLink>
                  </li>
                )}
                {isInitialized && (
                  <>
                    <li style={{ marginBottom: '0.5rem' }}>
                      <NavLink to="/dashboard" className={({ isActive }) => isActive ? "active" : ""} style={{ fontSize: '1rem', fontWeight: 'bold' }}>
                        📊 Hlavní pult
                      </NavLink>
                    </li>
                    <li style={{ marginBottom: '1rem' }}>
                      <NavLink to="/assistant" className={({ isActive }) => isActive ? "active" : ""} style={{ fontSize: '1rem', fontWeight: 'bold' }}>
                        💬 Asistent
                      </NavLink>
                    </li>
                    <li style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px', padding: '0.5rem 1rem' }}>
                      Archiv & Nástroje
                    </li>
                    <li><NavLink to="/invoices" className={({ isActive }) => isActive ? "active" : ""}>Nástroj: Faktury</NavLink></li>
                    <li><NavLink to="/taxes/calendar" className={({ isActive }) => isActive ? "active" : ""}>Nástroj: Daňový kalendář</NavLink></li>
                    <li><NavLink to="/taxes/checker" className={({ isActive }) => isActive ? "active" : ""}>Nástroj: Uznatelnost nákladů</NavLink></li>
                  </>
                )}
              </ul>
            </nav>

            {/* Spodní navigace pro nastavení */}
            {isInitialized && (
              <nav style={{ paddingBottom: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1rem' }}>
                <ul>
                  <li><NavLink to="/settings" className={({ isActive }) => isActive ? "active" : ""}>⚙️ Nastavení Profilu</NavLink></li>
                  <li><NavLink to="/background" className={({ isActive }) => isActive ? "active" : ""} style={{ color: '#64748b', fontSize: '0.85rem' }}>🔧 Pozadí (Debug)</NavLink></li>
                </ul>
              </nav>
            )}
          </aside>
          <main className="main-content">
            <Routes>
              {/* If initialized, root goes to dashboard. Otherwise, it goes to setup. */}
              <Route path="/" element={<Navigate to={isInitialized ? "/dashboard" : "/setup"} replace />} />

              {!isInitialized && (
                <Route path="/setup" element={<CompanySetup onInitSuccess={() => setIsInitialized(true)} />} />
              )}

              {isInitialized && (
                <>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/assistant" element={<Assistant />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="/invoices" element={<Invoices />} />
                  <Route path="/taxes/calendar" element={<TaxCalendar />} />
                  <Route path="/taxes/checker" element={<TaxChecker />} />
                  <Route path="/background" element={<Background />} />
                </>
              )}

              {/* Catch-all route to redirect back if trying to access unauthorized areas */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </Router>
    </ModalProvider>
  )
}

export default App;
