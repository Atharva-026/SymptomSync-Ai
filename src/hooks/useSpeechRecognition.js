import { useState, useRef, useCallback, useEffect } from 'react';

const SR =
  typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

const BLOCKED = 'Microphone access is blocked. Allow the microphone for this site and try again.';
const ERRORS = {
  'not-allowed': BLOCKED,
  'service-not-allowed': BLOCKED,
  'no-speech': 'No speech was heard. Tap the microphone and try again.',
  'audio-capture': 'No microphone was found.',
  network: 'Voice input needs an internet connection.',
  'language-not-supported': 'This language is not supported for voice input in this browser.'
};

const useSpeechRecognition = ({ onResult, onEnd } = {}) => {
  const supported = !!SR;
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const recRef = useRef(null);
  const finalRef = useRef('');
  const cbRef = useRef({ onResult, onEnd });
  cbRef.current = { onResult, onEnd };

  const start = useCallback((lang) => {
    if (!SR) return;
    setError('');
    const rec = new SR();
    rec.lang = lang;
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    finalRef.current = '';

    rec.onstart = () => setListening(true);
    rec.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i += 1) {
        const r = e.results[i];
        if (r.isFinal) finalRef.current += r[0].transcript;
        else interim += r[0].transcript;
      }
      cbRef.current.onResult?.((finalRef.current + interim).trim());
    };
    rec.onerror = (e) => {
      if (e.error !== 'aborted') setError(ERRORS[e.error] || 'Voice input failed. Please try again.');
    };
    rec.onend = () => {
      setListening(false);
      recRef.current = null;
      cbRef.current.onEnd?.(finalRef.current.trim());
    };

    recRef.current = rec;
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  }, []);

  const stop = useCallback(() => recRef.current?.stop(), []);
  const abort = useCallback(() => recRef.current?.abort(), []);

  useEffect(() => () => recRef.current?.abort(), []);

  return { supported, listening, error, start, stop, abort };
};

export default useSpeechRecognition;