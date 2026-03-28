import React from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, ExternalLink } from 'lucide-react';

const ScamAlertModal = ({ analysis, onClose }) => {
  if (!analysis) return null;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="alert-overlay"
    >
      <motion.div 
        initial={{ y: 50, scale: 0.9 }}
        animate={{ y: 0, scale: 1 }}
        className={`alert-card ${analysis.risk_level.toLowerCase()}`}
      >
        <div className="alert-header">
          <ShieldAlert size={40} className="pulse-danger" />
          <h2>DHO-KE-BAAZI! 🚨</h2>
        </div>
        
        <div className="alert-body">
          <p className="hindi-warning">{analysis.hindi_warning}</p>
          
          <div className="red-flags">
            <h4>Khatre ki Ghanti:</h4>
            <ul>
              {analysis.red_flags.map((flag, i) => (
                <li key={i}>⚠️ {flag}</li>
              ))}
            </ul>
          </div>
          
          <p className="explanation"><strong>Kyon?</strong> {analysis.explanation}</p>
        </div>

        <div className="alert-actions">
          <button className="btn-secondary" onClick={onClose}>Samajh Gaya</button>
          <button className="btn-primary" onClick={() => window.open('https://cybercrime.gov.in', '_blank')}>
            Report Karein <ExternalLink size={16} />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ScamAlertModal;
