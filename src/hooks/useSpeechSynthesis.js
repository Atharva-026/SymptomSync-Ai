import { useState, useEffect, useCallback, useRef } from 'react';
import { pickVoice, splitIntoChunks } from '../utils/speech';

const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;

const useSpeechSynthesis = () => {
  const supported = !!synth;
  const [speakingId, setSpeakingId] = useState(null);
  const voicesRef = useRef([]);
  const tokenRef = useRef(0);

  useEffect(() => {
    if (!synth) return undefined;
    const load = () => {
      voicesRef.current = synth.getVoices();
    };
    load();
    synth.addEventListener('voiceschanged', load);
    return () => {
      synth.removeEventListener('voiceschanged', load);
      synth.cancel();
    };
  }, []);

  const stop = useCallback(() => {
    tokenRef.current += 1;
    synth?.cancel();
    setSpeakingId(null);
  }, []);

  const speak = useCallback((id, text, lang) => {
    if (!synth || !text) return;
    synth.cancel();
    tokenRef.current += 1;
    const token = tokenRef.current;
    const chunks = splitIntoChunks(text);
    const voices = voicesRef.current.length ? voicesRef.current : synth.getVoices();
    const voice = pickVoice(voices, lang);

    setSpeakingId(id);
    chunks.forEach((chunk, i) => {
      const u = new SpeechSynthesisUtterance(chunk);
      u.lang = lang;
      if (voice) u.voice = voice;
      u.rate = 1.05;
      const finish = () => {
        if (tokenRef.current === token && i === chunks.length - 1) setSpeakingId(null);
      };
      u.onend = finish;
      u.onerror = finish;
      synth.speak(u);
    });
  }, []);

  return { supported, speakingId, speak, stop };
};

export default useSpeechSynthesis;