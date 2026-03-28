import React from 'react';
import { motion } from 'framer-motion';
import { UserCheck } from 'lucide-react';

const ConfidenceMeter = ({ level }) => {
  const levels = ['Shuruaat', 'Seekh Rahe', 'Samajhdaar', 'Expert'];
  const colors = ['#94a3b8', '#f59e0b', '#059669', '#2563eb'];
  const progress = (level / (levels.length - 1)) * 100;

  return (
    <div className="confidence-meter">
      <div className="meter-label">
        <UserCheck size={12} /> {levels[level]}
      </div>
      <div className="meter-track">
        <motion.div 
          className="meter-fill" 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          style={{ backgroundColor: colors[level] }}
        />
      </div>
    </div>
  );
};

export default ConfidenceMeter;
