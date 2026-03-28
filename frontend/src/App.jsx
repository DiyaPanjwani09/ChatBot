import React, { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import LandingPage from './components/pages/LandingPage';
import FeatureMenu from './components/pages/FeatureMenu';
import ChatRoom from './components/pages/ChatRoom';
import './App.css';

export default function App() {
  const [screen, setScreen] = useState('landing');
  const [feature, setFeature] = useState(null);

  return (
    <div className="app-shell">
      <AnimatePresence mode="wait">
        {screen === 'landing' && (
          <LandingPage 
            key="landing" 
            onStart={() => setScreen('menu')} 
          />
        )}
        
        {screen === 'menu' && (
          <FeatureMenu 
            key="menu" 
            onSelect={(f) => { 
                setFeature(f); 
                setScreen('chat'); 
            }} 
          />
        )}
        
        {screen === 'chat' && (
          <ChatRoom 
            key="chat" 
            feature={feature} 
            onBack={() => setScreen('menu')} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
