import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserCheck, CreditCard, Lock, ShieldCheck, ChevronRight, CheckCircle2 } from 'lucide-react';

const PracticeUPI = ({ onComplete, onCancel }) => {
  const [step, setStep] = useState(0);
  const [amount, setAmount] = useState('');
  const quickAmounts = [10, 50, 100, 500];
  const steps = [
    { title: 'Insaan Chunye', hindi: 'Kisko paise bhejne hain?', icon: <UserCheck size={32} /> },
    { title: 'Amount Dalein', hindi: 'Kitne paise bhejne hain?', icon: <CreditCard size={32} /> },
    { title: 'PIN Dalein', hindi: 'Apni Digital Chabi (PIN) Dalein', icon: <Lock size={32} /> },
    { title: 'Kamyaabi!', hindi: 'Ho Gaye Paise Bhej!', icon: <ShieldCheck size={32} /> }
  ];

  return (
    <motion.div 
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="simulator-overlay"
    >
      <div className="simulator-card">
        <div className="sim-header">
          <button onClick={onCancel} className="close-btn" style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>×</button>
          <h4 style={{ margin: 0 }}>UPI Seekhein (Simulation)</h4>
        </div>
        
        <div className="sim-content" style={{ padding: '2rem 0', textAlign: 'center' }}>
          <AnimatePresence mode="wait">
            <motion.div 
              key={step}
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              className="sim-step"
            >
              <div className="sim-icon" style={{ 
                width: '80px', height: '80px', 
                background: 'rgba(158, 55, 33, 0.1)', 
                color: 'var(--primary)',
                borderRadius: '50%',
                display: 'flex', justifyContent: 'center', alignItems: 'center',
                margin: '0 auto 1.5rem'
              }}>
                {steps[step].icon}
              </div>
              <h3 style={{ margin: '0 0 0.5rem' }}>{steps[step].hindi}</h3>
              <p style={{ color: 'var(--text-muted)' }}>{steps[step].title}</p>
              
              {step === 1 && (
                <div style={{ marginTop: '1.5rem' }}>
                  <div style={{ 
                    position: 'relative', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    marginBottom: '1rem' 
                  }}>
                    <span style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--primary)', marginRight: '8px' }}>₹</span>
                    <input 
                      type="number" 
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0"
                      autoFocus
                      style={{
                        border: 'none',
                        borderBottom: '2px solid var(--primary-light)',
                        fontSize: '2.5rem',
                        fontWeight: 800,
                        width: '150px',
                        textAlign: 'center',
                        outline: 'none',
                        color: 'var(--primary)',
                        background: 'transparent'
                      }}
                    />
                  </div>
                  
                  <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    {quickAmounts.map(val => (
                      <button 
                        key={val}
                        onClick={() => setAmount(val.toString())}
                        style={{
                          padding: '8px 16px',
                          borderRadius: '100px',
                          border: '1px solid var(--primary-light)',
                          background: amount === val.toString() ? 'var(--primary)' : 'white',
                          color: amount === val.toString() ? 'white' : 'var(--primary)',
                          fontWeight: 600,
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                          boxShadow: 'var(--shadow-sm)'
                        }}
                      >
                        ₹{val}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="mock-pin-pad" style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginTop: '1rem' }}>
                  {[1, 2, 3, 4, 5, 6].map(n => <div key={n} className="pin-dot" style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#e2e8f0' }}></div>)}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="sim-footer">
          {step < steps.length - 1 ? (
            <button 
              className="btn-primary" 
              style={{ width: '100%', padding: '1rem', borderRadius: 'var(--radius-full)', background: 'var(--primary)', color: 'white', border: 'none', fontWeight: 700, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', opacity: (step === 1 && (!amount || parseFloat(amount) <= 0)) ? 0.5 : 1, cursor: (step === 1 && (!amount || parseFloat(amount) <= 0)) ? 'not-allowed' : 'pointer' }} 
              onClick={() => {
                if (step === 1 && (!amount || parseFloat(amount) <= 0)) return;
                setStep(s => s + 1);
              }}
              disabled={step === 1 && (!amount || parseFloat(amount) <= 0)}
            >
              Agla Step <ChevronRight size={18} />
            </button>
          ) : (
            <button className="btn-primary success" style={{ width: '100%', padding: '1rem', borderRadius: 'var(--radius-full)', background: 'var(--success)', color: 'white', border: 'none', fontWeight: 700, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }} onClick={onComplete}>
              Wah! Aapne Seekh Liya! <CheckCircle2 size={18} />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default PracticeUPI;
