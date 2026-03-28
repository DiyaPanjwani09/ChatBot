import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Smartphone, Zap } from 'lucide-react';

const LandingPage = ({ onStart }) => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    className="screen landing premium"
  >
    <div className="glass-logo">
      <ShieldCheck size={64} color="#10b981" />
    </div>
    <motion.h1 
      initial={{ scale: 0.8 }} 
      animate={{ scale: 1 }}
      className="title-main"
    >
      सचेत AI
    </motion.h1>
    <p className="subtitle">Aapka Apna Digital Rakshak</p>
    
    <div className="hero-visual">
      <div className="orb orb-1"></div>
      <div className="orb orb-2"></div>
      <Smartphone size={140} className="phone-floating" />
    </div>

    <button className="btn-get-started" onClick={onStart}>
      Seekhna Shuru Karein <Zap size={20} />
    </button>
  </motion.div>
);

export default LandingPage;
