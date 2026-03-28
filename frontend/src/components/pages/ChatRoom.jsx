import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  Volume2, 
  Mic, 
  Camera, 
  ArrowUpRight, 
  ShieldAlert, 
  ThumbsUp, 
  ThumbsDown,
  Smartphone,
  Zap
} from 'lucide-react';
import ActionChip from '../shared/ActionChip';
import ConfidenceMeter from '../shared/ConfidenceMeter';
import ScamAlertModal from '../modals/ScamAlertModal';
import PracticeUPI from '../modals/PracticeUPI';
import ScamTest from '../modals/ScamTest';
import { useVoice } from '../../hooks/useVoice';

const ChatRoom = ({ feature, onBack }) => {
  const [messages, setMessages] = useState([
    { id: 1, text: `Namaste! Main aapka Digital Rakshak hoon. Chaliye ${feature.hindi} shuru karte hain.`, sender: 'ai' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [confidence, setConfidence] = useState(0);
  const [status, setStatus] = useState('');
  const [mode, setMode] = useState(feature.mode || 'chat');
  const [showEmergency, setShowEmergency] = useState(false);
  const [attachment, setAttachment] = useState(null);
  const [scamAlert, setScamAlert] = useState(null);
  const [feedbacks, setFeedbacks] = useState({});
  const [ocrResult, setOcrResult] = useState(null);
  
  const scrollRef = useRef(null);
  const fileInputRef = useRef(null);

  const { 
    isSupported, isListening, isSpeaking, language, toggleLanguage, 
    startListening, stopListening, speak 
  } = useVoice({
    onTranscript: (text) => {
      setInput(text);
      handleSend(text);
    },
    onStatusChange: setStatus
  });

  useEffect(() => {
    if (language !== 'hi-IN') toggleLanguage();
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    if (messages.length > 5 && confidence === 0) setConfidence(1);
  }, [messages, confidence]);

  const handleFeedback = async (msgId, text, rating) => {
    setFeedbacks(prev => ({ ...prev, [msgId]: rating }));
    try {
      await fetch('http://localhost:8000/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message_text: text, rating: rating })
      });
    } catch (err) { console.error(err); }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result;
        setAttachment(base64);
        
        setLoading(true);
        setStatus('Photo Scan Ho Raha Hai...');
        try {
          const resp = await fetch('http://localhost:8000/ocr', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image_data: base64 })
          });
          const analysis = await resp.json();
          setOcrResult(analysis);
          speak(analysis.hindi_summary);
        } catch (err) {
          console.error(err);
        } finally {
          setLoading(false);
          setStatus('');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async (textOverride, isSystem = false) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim() && !attachment) return;

    const currentImage = attachment;
    if (!isSystem) {
      setMessages(prev => [...prev, { 
        id: Date.now(), 
        text: textToSend, 
        sender: 'user', 
        image: currentImage 
      }]);
    }
    
    setInput('');
    setAttachment(null);
    setLoading(true);

    try {
      const response = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          user_id: 'user_1', 
          message: textToSend || "Is photo ko dekhiye", 
          image_data: currentImage 
        })
      });
      const data = await response.json();
      const aiReply = data.response || "Maaf kijiye, system mein thodi kharabi hai. Kripya phir se puchenge?";
      
      setMessages(prev => [...prev, { 
        id: Date.now() + 1, 
        text: aiReply, 
        sender: 'ai' 
      }]);
      speak(aiReply);
    } catch (err) {
      setMessages(prev => [...prev, { id: Date.now() + 2, text: "Internet check karein.", sender: 'ai' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="screen chat-premium">
      <header className="premium-header">
        <button onClick={onBack} className="icon-btn" style={{ background: 'none', border: 'none', cursor: 'pointer' }}><ArrowLeft /></button>
        <div className="header-main">
          <h3 style={{ margin: 0 }}>सचेत AI</h3>
          <ConfidenceMeter level={confidence} />
        </div>
        <button onClick={toggleLanguage} className="lang-toggle-btn" style={{ padding: '4px 12px', borderRadius: '100px', border: '1px solid #e2e8f0', background: 'white', fontWeight: 700, cursor: 'pointer' }}>
          {language === 'hi-IN' ? 'EN' : 'HI'}
        </button>
      </header>

      <ScamAlertModal analysis={scamAlert} onClose={() => setScamAlert(null)} />

      {ocrResult && (
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="ocr-results-card"
          style={{
            margin: '10px',
            padding: '1.5rem',
            background: 'white',
            borderRadius: '24px',
            border: '1px solid var(--primary)',
            boxShadow: '0 10px 25px rgba(0,0,0,0.05)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <h4 style={{ color: 'var(--primary)', margin: 0 }}>Photo ki Jaanch 📸</h4>
            <button onClick={() => setOcrResult(null)} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>×</button>
          </div>
          <p style={{ fontWeight: 600, margin: '10px 0' }}>{ocrResult.hindi_summary}</p>
          <div style={{ 
            background: 'var(--surface-container-highest)', 
            padding: '10px', 
            borderRadius: '12px',
            fontSize: '0.85rem',
            marginBottom: '10px'
          }}>
            <strong>Photo mein kya likha hai:</strong>
            <p style={{ margin: '5px 0 0' }}>{ocrResult.extracted_text.substring(0, 100)}...</p>
          </div>
          <div className="safety-tips-row">
            {ocrResult.safety_tips.map((tip, i) => (
              <div key={i} className="safety-tip-pill">✅ {tip}</div>
            ))}
          </div>
        </motion.div>
      )}

      {mode === 'practice' && (
        <PracticeUPI 
          onComplete={() => { setMode('chat'); setConfidence(2); handleSend("Maine seekh liya!", true); }}
          onCancel={() => setMode('chat')}
        />
      )}

      {mode === 'quiz' && (
        <ScamTest 
          onResult={(correct, finished) => { if (finished) { setMode('chat'); setConfidence(3); handleSend("Maira fraud test khatam hua!", true); } }}
          onCancel={() => setMode('chat')}
        />
      )}

      <div className="chat-viewport">
        {messages.map((m, i) => (
          <motion.div 
            key={i} 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`msg-row ${m.sender === 'user' ? 'user' : 'ai'}`}
          >
            <div className={`bubble-premium ${m.sender === 'user' ? 'user' : 'ai'}`}>
              {m.image ? (
                <img src={m.image} alt="Upload" className="msg-img" />
              ) : (
                <div className="msg-text">{m.text}</div>
              )}
              
              {m.sender === 'ai' && (
                <div className="ai-controls" style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                  <button onClick={() => speak(m.text)} className="control-btn speaker-btn" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)' }}>
                    <Volume2 size={16} />
                  </button>
                  <div className="feedback-group" style={{ display: 'flex', gap: '4px' }}>
                    <button 
                      onClick={() => handleFeedback(m.id, m.text, 'up')} 
                      className={`control-btn ${feedbacks[m.id] === 'up' ? 'active-up' : ''}`}
                      style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      <ThumbsUp size={16} />
                    </button>
                    <button 
                      onClick={() => handleFeedback(m.id, m.text, 'down')} 
                      className={`control-btn ${feedbacks[m.id] === 'down' ? 'active-down' : ''}`}
                      style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      <ThumbsDown size={16} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        ))}
        {loading && <div className="typing-indicator" style={{ padding: '0 1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Rakshak soch raha hai...</div>}
        <div ref={scrollRef} />
      </div>

      {status && (
        <div className="voice-status-bar">
          <div className="status-dot" style={{ width: '8px', height: '8px', borderRadius: '50%', background: isListening ? '#dc2626' : 'var(--primary)', animation: isListening ? 'pulse 1s infinite' : 'none' }}></div>
          {status}
        </div>
      )}

      <div className="chat-controls">
        <div className="action-chips-row">
          <ActionChip 
            label="समझ नहीं आया (सरल करें)" 
            onClick={() => handleSend("[SIMPLIFY_FURTHER] कृपयाइसे और सरल शब्दों में समझाएं")}
            icon={Zap}
            disabled={loading}
          />
          <ActionChip 
            label="उदाहरण दें" 
            onClick={() => handleSend("कोई उदाहरण देकर समझाएं")}
            icon={Smartphone}
            disabled={loading}
          />
          <ActionChip 
            label="फोटो भेजें" 
            onClick={() => fileInputRef.current?.click()}
            icon={Camera}
            disabled={loading}
          />
        </div>

        {attachment && (
          <div className="attachment-preview">
            <img src={attachment} alt="preview" />
            <button onClick={() => setAttachment(null)}>×</button>
          </div>
        )}
        <div className="input-deck">
          <input 
            type="file" 
            hidden 
            ref={fileInputRef} 
            accept="image/*" 
            onChange={handleFileUpload} 
          />
          <button 
            className="btn-camera"
            onClick={() => fileInputRef.current?.click()}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
          >
            <Camera size={20} />
          </button>
          <button 
            className={`btn-mic-premium ${isListening ? 'active' : ''}`}
            onClick={isListening ? stopListening : startListening}
          >
            <Mic size={24} />
          </button>
          <input 
            placeholder={language === 'hi-IN' ? 'Boliye ya likhein...' : 'Speak or type...'}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent' }}
          />
          <button className="btn-send-premium" onClick={() => handleSend()} style={{ background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', justifyContent: 'center', alignItems: 'center', cursor: 'pointer' }}>
            <ArrowUpRight size={24} />
          </button>
        </div>
      </div>

      <button className="emergency-fab" onClick={() => setShowEmergency(true)}>
        <ShieldAlert />
      </button>

      {showEmergency && (
        <div className="emergency-modal">
          <div className="modal-content">
            <h3 style={{ color: 'var(--danger)', margin: '0 0 1rem' }}>Dhokebaazi ki Madad</h3>
            <p>Agar aapne PIN ya OTP bataya hai:</p>
            <ol style={{ paddingLeft: '1.2rem', margin: '1rem 0' }}>
              <li>Bank ko turant phone karke khata band karayein.</li>
              <li>1930 (Cyber Crime Helpline) par call karein.</li>
              <li>cybercrime.gov.in par report karein.</li>
            </ol>
            <button className="btn-red" style={{ width: '100%', padding: '1rem', borderRadius: 'var(--radius-full)', background: 'var(--danger)', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer' }} onClick={() => window.open('tel:1930')}>1930 Call Karein</button>
            <button className="btn-link" style={{ width: '100%', padding: '0.5rem', background: 'none', border: 'none', color: 'var(--text-muted)', marginTop: '0.5rem', cursor: 'pointer' }} onClick={() => setShowEmergency(false)}>Main Surakshit Hoon</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatRoom;
