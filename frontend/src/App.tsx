import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import CompanySetup from './pages/CompanySetup';
import Settings from './pages/Settings';
import Invoices from './pages/Invoices';
import Taxes from './pages/Taxes';
import Background from './pages/Background';

function App() {
  return (
    <Router>
      <div className="layout">
        <aside className="sidebar">
          <h2>Business AI</h2>
          {/* Hlavní navigace nahoře */}
          <nav style={{ flex: 1 }}>
            <ul>
              <li><NavLink to="/invoices" className={({isActive}) => isActive ? "active" : ""}>Faktury</NavLink></li>
              <li><NavLink to="/taxes" className={({isActive}) => isActive ? "active" : ""}>Daňová agenda</NavLink></li>
              <li><NavLink to="/setup" className={({isActive}) => isActive ? "active" : ""}>1. Iniciace (ARES)</NavLink></li>
            </ul>
          </nav>
          
          {/* Spodní navigace pro nastavení */}
          <nav style={{ paddingBottom: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1rem' }}>
            <ul>
              <li><NavLink to="/settings" className={({isActive}) => isActive ? "active" : ""}>⚙️ Nastavení Profilu</NavLink></li>
              <li><NavLink to="/background" className={({isActive}) => isActive ? "active" : ""} style={{color: '#64748b', fontSize: '0.85rem'}}>🔧 Pozadí (Debug)</NavLink></li>
            </ul>
          </nav>
        </aside>
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Navigate to="/invoices" replace />} />
            <Route path="/setup" element={<CompanySetup />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/invoices" element={<Invoices />} />
            <Route path="/taxes" element={<Taxes />} />
            <Route path="/background" element={<Background />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App;
