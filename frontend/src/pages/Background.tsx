import React, { useState, useEffect } from 'react';
import api from '../api';

const Background = () => {
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    fetchContext();
  }, []);

  const fetchContext = async () => {
    try {
      const res = await api.get('/company/context');
      if (res.data) setProfile(res.data);
    } catch(e) {
      console.error(e);
    }
  }

  return (
    <div className="card" style={{border: '1px solid #e2e8f0', background: '#f8fafc', boxShadow: 'none'}}>
      <h1 style={{color: '#64748b'}}>⚙️ Systémové pozadí (Debug)</h1>
      <p style={{marginBottom: '2rem', color: '#94a3b8'}}>
        Tato stránka slouží k nahlédnutí do "hlavy" asistenta. Uživatelé ji v ostrém režimu neuvidí. Zobrazuje se zde Master Prompt, který řídí chování AI dle parametrů firmy.
      </p>

      {!profile ? (
        <p>Zatím nebyl vygenerován žádný Master Prompt (firma není ziniciována).</p>
      ) : (
        <>
          <div className="result-box" style={{marginTop: '0', backgroundColor: 'white'}}>
            <h3 style={{color: '#334155'}}>Vygenerovaný Master Prompt</h3>
            <div className="result-content" style={{fontSize: '0.85rem', color: '#475569', backgroundColor: '#f1f5f9', border: 'none'}}>
              {profile.master_prompt || 'Chybí.'}
            </div>
          </div>
          
          <div className="result-box" style={{backgroundColor: 'white'}}>
            <h3 style={{color: '#334155'}}>Iniciační auditní poznámky (log)</h3>
            <div className="result-content" style={{fontSize: '0.85rem', color: '#475569', backgroundColor: '#f1f5f9', border: 'none'}}>
              {profile.audit_notes || 'Zatím neprovedeno.'}
            </div>
          </div>
          
          <div className="result-box" style={{backgroundColor: 'white'}}>
            <h3 style={{color: '#334155'}}>Aktuální datový profil v DB</h3>
            <pre className="result-content" style={{fontSize: '0.85rem', color: '#475569', backgroundColor: '#f1f5f9', border: 'none'}}>
              {JSON.stringify({
                ico: profile.ico,
                company_name: profile.company_name,
                address: profile.address,
                vat_regime: profile.vat_regime,
                main_services: profile.main_services
              }, null, 2)}
            </pre>
          </div>
        </>
      )}
    </div>
  );
};

export default Background;
