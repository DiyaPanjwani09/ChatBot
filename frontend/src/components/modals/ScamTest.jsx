import React, { useState } from 'react';

const ScamTest = ({ onResult, onCancel }) => {
  const [current, setCurrent] = useState(0);
  const tests = [
    { msg: "Badhai ho! Aapne ₹50,000 jeete hain. Yahan click karein: bi.ly/scam-link", type: 'scam' },
    { msg: "Zaroori: Aapka bank khata band ho jayega. 9876543210 par phone karein.", type: 'scam' },
    { msg: "Recharge ka OTP 445566 hai. Kisi ko na batayein.", type: 'safe' }
  ];

  const handleChoice = (choice) => {
    const isCorrect = choice === tests[current].type;
    if (current < tests.length - 1) {
      setCurrent(c => c + 1);
      onResult(isCorrect);
    } else {
      onResult(isCorrect, true);
    }
  };

  return (
    <div className="quiz-overlay">
      <div className="quiz-card">
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <span style={{ fontWeight: 700, fontSize: '1.2rem' }}>Safe ya Fraud?</span>
          <button onClick={onCancel} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>×</button>
        </header>
        <div className="quiz-msg" style={{ marginBottom: '2rem', textAlign: 'center' }}>
          <p style={{ margin: '0 0 1rem' }}>Kya yeh message surakshit hai?</p>
          <div className="sms-bubble" style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0', fontWeight: 600 }}>
            {tests[current].msg}
          </div>
        </div>
        <div className="quiz-actions" style={{ display: 'flex', gap: '12px' }}>
          <button className="btn-safe" style={{ flex: 1, padding: '1rem', borderRadius: 'var(--radius-full)', background: '#dcfce7', color: '#15803d', border: '1px solid #15803d', fontWeight: 700 }} onClick={() => handleChoice('safe')}>Sahi hai ✅</button>
          <button className="btn-scam" style={{ flex: 1, padding: '1rem', borderRadius: 'var(--radius-full)', background: '#fee2e2', color: '#b91c1c', border: '1px solid #b91c1c', fontWeight: 700 }} onClick={() => handleChoice('scam')}>Dhokha hai ❌</button>
        </div>
      </div>
    </div>
  );
};

export default ScamTest;
