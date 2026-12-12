import React, { useState, useRef } from 'react';
import { Card, Form, Button } from 'react-bootstrap';
import { FaPaperPlane, FaMicrophone, FaStop } from 'react-icons/fa';
import useSpeechRecognition from '../../hooks/useSpeechRecognition';
import { getSavedVoiceLang } from '../../utils/speech';

const ChatInput = ({ onSubmit }) => {
  const [input, setInput] = useState('');
  const baseRef = useRef('');
  const stt = useSpeechRecognition({
    onResult: (text) => {
      const base = baseRef.current;
      setInput(`${base}${base && text ? ' ' : ''}${text}`);
    }
  });

  const toggleMic = () => {
    if (stt.listening) {
      stt.stop();
      return;
    }
    baseRef.current = input.trim();
    stt.start(getSavedVoiceLang());
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) {
      stt.abort();
      onSubmit(input);
      setInput('');
    }
  };

  return (
    <Card className="shadow-custom fade-in">
      <Card.Body className="p-4">
        <h2 className="h4 mb-4">How are you feeling today?</h2>

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <div className="position-relative">
              <Form.Control
                as="textarea"
                rows={4}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe your symptoms in your own words... (e.g., 'I have a headache and feel dizzy')"
                className="pe-5"
                style={{ resize: 'none' }}
                aria-label="Describe your symptoms"
              />

              {stt.supported && (
                <Button
                  variant="link"
                  className={`position-absolute top-0 end-0 m-2 ${stt.listening ? 'text-danger' : 'text-muted'}`}
                  type="button"
                  onClick={toggleMic}
                  aria-pressed={stt.listening}
                  aria-label={stt.listening ? 'Stop voice input' : 'Start voice input'}
                  title={stt.listening ? 'Stop' : 'Speak your symptoms'}
                >
                  {stt.listening ? <FaStop size={20} /> : <FaMicrophone size={20} />}
                </Button>
              )}
            </div>
            {stt.error && <div className="text-danger small mt-2" role="alert">{stt.error}</div>}
          </Form.Group>

          <Button variant="primary" type="submit" className="w-100 py-2" size="lg">
            <FaPaperPlane className="me-2" />
            Analyze Symptoms
          </Button>
        </Form>

        <div className="mt-3 text-muted small">
          <strong>Tip:</strong> Be as specific as possible. Include when symptoms started, severity, and any changes.
        </div>
      </Card.Body>
    </Card>
  );
};

export default ChatInput;