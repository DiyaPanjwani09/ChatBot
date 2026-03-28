import { useState, useEffect, useCallback, useRef } from 'react';

export const useVoice = ({ onTranscript, onStatusChange }) => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [language, setLanguage] = useState('hi-IN');
  const recognitionRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);
  const onTranscriptRef = useRef(onTranscript);
  const onStatusChangeRef = useRef(onStatusChange);

  // Keep refs up to date
  useEffect(() => { onTranscriptRef.current = onTranscript; }, [onTranscript]);
  useEffect(() => { onStatusChangeRef.current = onStatusChange; }, [onStatusChange]);

  // Check for browser support
  const isSupported = !!(window.SpeechRecognition || window.webkitSpeechRecognition);

  useEffect(() => {
    if (!isSupported) {
      if (onStatusChangeRef.current) onStatusChangeRef.current('Speech recognition not supported in this browser.');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = language;

    recognition.onstart = () => {
      setIsListening(true);
      if (onStatusChangeRef.current) onStatusChangeRef.current(language === 'hi-IN' ? 'Sun raha hoon... Boliye' : 'Listening... Please speak');
    };

    recognition.onresult = (event) => {
      const transcript = event.results[event.results.length - 1][0].transcript;
      const isFinal = event.results[event.results.length - 1].isFinal;
      
      if (onStatusChangeRef.current) onStatusChangeRef.current(transcript);
      
      if (isFinal && onTranscriptRef.current) {
        onTranscriptRef.current(transcript);
      }
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
      
      let errorMsg = '';
      if (event.error === 'not-allowed') errorMsg = 'Mic permission nahi mili.';
      else if (event.error === 'no-speech') errorMsg = 'Awaaz nahi aai.';
      else errorMsg = `Dikkat: ${event.error}`;
      
      if (onStatusChangeRef.current) onStatusChangeRef.current(errorMsg);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.onend = null; // Prevent state update on unmount
        recognitionRef.current.stop();
      }
    };
  }, [language, isSupported]); // Only re-init when language or support changes

  const startListening = useCallback(() => {
    if (!isSupported) return;
    
    // Stop speaking first
    if (synthRef.current) synthRef.current.cancel();
    setIsSpeaking(false);

    if (recognitionRef.current && !isListening) {
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error('Start listening error:', err);
        // Sometimes recognition is already started but state is wrong
        setIsListening(true);
      }
    }
  }, [isListening, isSupported]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  }, [isListening]);

  const toggleLanguage = useCallback(() => {
    setLanguage(prev => prev === 'hi-IN' ? 'en-IN' : 'hi-IN');
    if (onStatusChange) onStatusChange(`Language changed to ${language === 'hi-IN' ? 'English' : 'Hindi'}`);
  }, [language, onStatusChange]);

  const detectLanguage = (text) => {
    const hindiPattern = /[\u0900-\u097F]/;
    return hindiPattern.test(text) ? 'hi-IN' : 'en-IN';
  };

  const speak = useCallback((text) => {
    if (!synthRef.current) return;

    synthRef.current.cancel();

    const detectedLang = detectLanguage(text);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = detectedLang;
    
    const voices = synthRef.current.getVoices();
    let selectedVoice = voices.find(v => v.lang.startsWith(detectedLang.split('-')[0]));
    
    const premiumVoice = voices.find(v => v.name.includes('Google') && v.lang.startsWith(detectedLang.split('-')[0]));
    if (premiumVoice) selectedVoice = premiumVoice;

    if (selectedVoice) utterance.voice = selectedVoice;

    utterance.rate = 0.85;
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    synthRef.current.speak(utterance);
  }, []);

  const stopSpeaking = useCallback(() => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsSpeaking(false);
    }
  }, []);

  return {
    isSupported,
    isListening,
    isSpeaking,
    language,
    setLanguage,
    toggleLanguage,
    startListening,
    stopListening,
    speak,
    stopSpeaking
  };
};
