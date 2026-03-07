import React from 'react';
import { Link } from 'react-router-dom';

const MainLayout: React.FC<{children: React.ReactNode}> = ({ children }) => {
  return (
    <div className="layout">
      <nav>
        <ul>
          <li><Link to="/">Firma (Setup)</Link></li>
          <li><Link to="/invoices">Faktury</Link></li>
          <li><Link to="/taxes">Daně & Náklady</Link></li>
        </ul>
      </nav>
      <main>
        {children}
      </main>
    </div>
  );
};

export default MainLayout;
