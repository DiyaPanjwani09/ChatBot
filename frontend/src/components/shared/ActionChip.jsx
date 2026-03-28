import React from 'react';
import { motion } from 'framer-motion';

const ActionChip = ({ label, onClick, icon: Icon, disabled }) => (
  <motion.button
    whileTap={{ scale: 0.95 }}
    onClick={onClick}
    disabled={disabled}
    className={`action-chip ${disabled ? 'disabled' : ''}`}
    style={{
      background: 'white',
      border: '1px solid rgba(139, 113, 108, 0.1)',
      padding: '0.8rem 1.2rem',
      borderRadius: 'var(--radius-full)',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '0.95rem',
      fontWeight: '600',
      color: 'var(--on-surface)',
      cursor: 'pointer',
      whiteSpace: 'nowrap'
    }}
  >
    {Icon && <Icon size={18} style={{ color: 'var(--primary)' }} />}
    {label}
  </motion.button>
);

export default ActionChip;
