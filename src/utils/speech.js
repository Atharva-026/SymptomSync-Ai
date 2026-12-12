export const VOICE_LANGUAGES = [
  { code: 'en-IN', label: 'English' },
  { code: 'hi-IN', label: 'Hindi' },
  { code: 'mr-IN', label: 'Marathi' },
  { code: 'kn-IN', label: 'Kannada' }
];

const STORAGE_KEY = 'symptomsync.voiceLang';

export const getSavedVoiceLang = () => {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return VOICE_LANGUAGES.some((l) => l.code === v) ? v : 'en-IN';
  } catch {
    return 'en-IN';
  }
};

export const saveVoiceLang = (code) => {
  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch {
    /* storage unavailable */
  }
};

// Fixed phrases spoken around the AI reply (safety text, labels)
const PHRASES = {
  'en-IN': {
    emergency: 'This may be an emergency. Call 112, or 108 for an ambulance, or go to the nearest emergency room now.',
    risk: 'Risk level: {level}.',
    levels: { low: 'low', moderate: 'moderate', high: 'high', emergency: 'emergency' },
    specialist: 'Recommended specialist: {spec}.',
    flags: 'Warning signs to watch for: {list}.',
    questions: 'I have a few questions.',
    disclaimer: 'This is guidance only and not a substitute for a doctor. In an emergency, call 112.'
  },
  'hi-IN': {
    emergency: 'यह आपातकाल हो सकता है। 112 पर कॉल करें, एम्बुलेंस के लिए 108 पर कॉल करें, या तुरंत नज़दीकी आपातकालीन कक्ष में जाएँ।',
    risk: 'जोखिम स्तर: {level}।',
    levels: { low: 'कम', moderate: 'मध्यम', high: 'उच्च', emergency: 'आपातकालीन' },
    specialist: 'सुझाए गए विशेषज्ञ: {spec}।',
    flags: 'ध्यान रखने योग्य चेतावनी संकेत: {list}।',
    questions: 'मेरे कुछ प्रश्न हैं।',
    disclaimer: 'यह केवल मार्गदर्शन है, डॉक्टर का विकल्प नहीं है। आपातकाल में 112 पर कॉल करें।'
  },
  'mr-IN': {
    emergency: 'ही आणीबाणीची परिस्थिती असू शकते. 112 वर कॉल करा, रुग्णवाहिकेसाठी 108 वर कॉल करा, किंवा लगेच जवळच्या आपत्कालीन विभागात जा.',
    risk: 'जोखीम पातळी: {level}.',
    levels: { low: 'कमी', moderate: 'मध्यम', high: 'उच्च', emergency: 'आणीबाणी' },
    specialist: 'सुचवलेले तज्ज्ञ: {spec}.',
    flags: 'लक्षात ठेवण्याजोगी धोक्याची चिन्हे: {list}.',
    questions: 'माझे काही प्रश्न आहेत.',
    disclaimer: 'हे फक्त मार्गदर्शन आहे, डॉक्टरांना पर्याय नाही. आणीबाणीच्या वेळी 112 वर कॉल करा.'
  },
  'kn-IN': {
    emergency: 'ಇದು ತುರ್ತು ಪರಿಸ್ಥಿತಿ ಆಗಿರಬಹುದು. 112ಕ್ಕೆ ಕರೆ ಮಾಡಿ, ಆಂಬ್ಯುಲೆನ್ಸ್‌ಗಾಗಿ 108ಕ್ಕೆ ಕರೆ ಮಾಡಿ, ಅಥವಾ ತಕ್ಷಣ ಹತ್ತಿರದ ತುರ್ತು ವಿಭಾಗಕ್ಕೆ ಹೋಗಿ.',
    risk: 'ಅಪಾಯದ ಮಟ್ಟ: {level}.',
    levels: { low: 'ಕಡಿಮೆ', moderate: 'ಮಧ್ಯಮ', high: 'ಹೆಚ್ಚು', emergency: 'ತುರ್ತು' },
    specialist: 'ಶಿಫಾರಸು ಮಾಡಿದ ತಜ್ಞರು: {spec}.',
    flags: 'ಗಮನಿಸಬೇಕಾದ ಎಚ್ಚರಿಕೆ ಲಕ್ಷಣಗಳು: {list}.',
    questions: 'ನನ್ನ ಕೆಲವು ಪ್ರಶ್ನೆಗಳಿವೆ.',
    disclaimer: 'ಇದು ಕೇವಲ ಮಾರ್ಗದರ್ಶನ, ವೈದ್ಯರ ಬದಲಿಗೆ ಅಲ್ಲ. ತುರ್ತು ಸಂದರ್ಭದಲ್ಲಿ 112ಕ್ಕೆ ಕರೆ ಮಾಡಿ.'
  }
};

// Pick the speaking language from the text itself, so a Hindi voice never reads English
export const detectSpeechLang = (text, preferred = 'en-IN') => {
  const letters = (text || '').replace(/[\s\d.,;:!?'"()\-\u2013\u2014*#_`>[\]/\\|\u0964]/g, '');
  if (!letters) return preferred;
  const count = (re) => (text.match(re) || []).length;
  if (count(/[\u0C80-\u0CFF]/g) / letters.length > 0.3) return 'kn-IN';
  if (count(/[\u0900-\u097F]/g) / letters.length > 0.3) return preferred === 'mr-IN' ? 'mr-IN' : 'hi-IN';
  return 'en-IN';
};

export const stripMarkdown = (md = '') =>
  md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}#{1,6}\s*/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+[.)]\s+/gm, '')
    .replace(/(\*\*|__|\*|_)/g, '')
    .replace(/([^.!?\u0964:;,])\s*\n+\s*/g, '$1. ')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();

const questionText = (q) =>
  typeof q === 'string' ? q : q?.question || q?.text || q?.title || q?.label || q?.prompt || '';

// Builds what should be spoken for one assistant message, including safety text
export const buildSpeechText = (message, preferred) => {
  const s = message.structured || {};
  const body = stripMarkdown(message.content || '');
  const qs =
    s.mode === 'asking' && Array.isArray(s.questions)
      ? s.questions.map(questionText).filter(Boolean)
      : [];

  const lang = detectSpeechLang(body || qs.join(' '), preferred);
  const P = PHRASES[lang] || PHRASES['en-IN'];
  const parts = [];

  if (s.isEmergency) parts.push(P.emergency);
  if (body) parts.push(body);

  const a = s.assessment;
  if (a) {
    if (a.riskLevel) {
      const level = P.levels[String(a.riskLevel).toLowerCase()] || a.riskLevel;
      parts.push(P.risk.replace('{level}', level));
    }
    if (a.recommendedSpecialty) parts.push(P.specialist.replace('{spec}', a.recommendedSpecialty));
    if (Array.isArray(a.redFlags) && a.redFlags.length) {
      parts.push(P.flags.replace('{list}', a.redFlags.map(String).join(', ')));
    }
  }

  if (qs.length) parts.push(`${P.questions} ${qs.join(' ')}`);
  if (s.isEmergency || a) parts.push(P.disclaimer);

  return { lang, text: parts.join(' ') };
};

// Prefer natural/online voices (Edge has good ones for en-IN, hi-IN, mr-IN, kn-IN)
export const pickVoice = (voices, lang) => {
  const base = lang.split('-')[0].toLowerCase();
  const exact = voices.filter((v) => v.lang && v.lang.replace('_', '-').toLowerCase() === lang.toLowerCase());
  const loose = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith(base));
  const pool = exact.length ? exact : loose;
  if (!pool.length) return null;
  return (
    pool.find((v) => /natural/i.test(v.name)) ||
    pool.find((v) => /online/i.test(v.name)) ||
    pool.find((v) => /google/i.test(v.name)) ||
    pool[0]
  );
};

// Short chunks so the first sentence starts speaking straight away
export const splitIntoChunks = (text, max = 180) => {
  const sentences = (text.match(/[^.!?\u0964]+[.!?\u0964]*/g) || [text]).map((s) => s.trim()).filter(Boolean);
  const chunks = [];
  let current = '';
  sentences.forEach((s) => {
    if (current && (current + ' ' + s).length > max) {
      chunks.push(current);
      current = s;
    } else {
      current = current ? `${current} ${s}` : s;
    }
  });
  if (current) chunks.push(current);
  return chunks;
};