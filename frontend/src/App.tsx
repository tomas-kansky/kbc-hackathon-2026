import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import CompanySetup from './pages/CompanySetup';
import Invoices from './pages/Invoices';
import Taxes from './pages/Taxes';

function App() {
  return (
    <Router>
      <div className="layout">
        <aside className="sidebar">
          <h2>Business AI</h2>
          <nav>
            <ul>
              <li><NavLink to="/" className={({isActive}) => isActive ? "active" : ""}>Firma (Setup)</NavLink></li>
              <li><NavLink to="/invoices" className={({isActive}) => isActive ? "active" : ""}>Faktury</NavLink></li>
              <li><NavLink to="/taxes" className={({isActive}) => isActive ? "active" : ""}>Daňová agenda</NavLink></li>
            </ul>
          </nav>
        </aside>
        <main className="main-content">
          <Routes>
            <Route path="/" element={<CompanySetup />} />
            <Route path="/invoices" element={<Invoices />} />
            <Route path="/taxes" element={<Taxes />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App;
