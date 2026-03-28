import React from 'react';
import { motion } from 'framer-motion';
import { CreditCard, AlertTriangle, Bell, Smartphone, ShieldAlert, Phone } from 'lucide-react';

const FeatureMenu = ({ onSelect }) => {
  const features = [
    { id: 'upi', title: 'UPI Seekhein', hindi: 'Paise Bhejna Seekhein', icon: <CreditCard />, color: '#10b981', mode: 'practice' },
    { id: 'scams', title: 'Scam Pehchaney', hindi: 'Dhokha Pehchane', icon: <AlertTriangle />, color: '#f59e0b', mode: 'quiz' },
    { id: 'guardian', title: 'Hamesha Surakshit', hindi: 'Digital Rakshak', icon: <Bell />, color: '#ef4444', mode: 'guardian' },
    { id: 'digilocker', title: 'Mobile Chalana', hindi: 'Mobile Sikhen', icon: <Smartphone />, color: '#3b82f6', mode: 'chat' },
  ];

  return (
    <motion.div 
      initial={{ x: 100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="screen menu-premium"
    >
      <h2 style={{ marginBottom: '2rem' }}>Aaj aap kya seekhna chahte hain?</h2>
      <div className="premium-grid" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.2rem' }}>
        {features.map(f => (
          <motion.div 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            key={f.id} 
            className="premium-card" 
            onClick={() => onSelect(f)}
          >
            <div className="icon-wrapper" style={{ background: f.color }}>
              {f.icon}
            </div>
            <div className="card-info">
              <h3>{f.hindi}</h3>
              <p>{f.title}</p>
            </div>
          </motion.div>
        ))}
      </div>
      
      <div className="emergency-banner">
        <ShieldAlert size={24} />
        <div>
          <h4>Kya Dhokha Hua?</h4>
          <p>Lal button dabayein turant madad payein</p>
        </div>
        <button className="btn-emergency-mini" onClick={() => window.open('tel:1930')}><Phone size={16} /> 1930</button>
      </div>
    </motion.div>
  );
};

export default FeatureMenu;
